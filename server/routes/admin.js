import express from 'express';
import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { Prisma } from '@prisma/client';
import { addNotification } from '../websockets/server.js';

const router = express.Router();

// Resolve project root regardless of where server is started
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..', '..');
const scraperScript = path.resolve(projectRoot, 'scraper', 'run_spider.py');

function resolvePythonInterpreter() {
  const venvPython = path.resolve(projectRoot, '.venv', 'bin', 'python');
  const venvPython3 = path.resolve(projectRoot, '.venv', 'bin', 'python3');
  if (fs.existsSync(venvPython)) return venvPython;
  if (fs.existsSync(venvPython3)) return venvPython3;
  return 'python3';
}

// Simple admin guard: require header X-Admin: true (replace with real auth later)
router.post('/scrape', async (req, res) => {
  try {
    const isAdmin = req.headers['x-admin'] === 'true';
    if (!isAdmin) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const amount = parseInt(req.body.amount || '30', 10);

    const pythonExec = resolvePythonInterpreter();
    const py = spawn(pythonExec, [scraperScript, String(amount)], {
      cwd: projectRoot,
      env: process.env
    });

    const items = [];
    let stderr = '';

    py.stdout.on('data', (data) => {
      const lines = data.toString().split('\n').filter(Boolean);
      for (const line of lines) {
        try {
          items.push(JSON.parse(line));
        } catch (_) {
          // ignore non-JSON
        }
      }
    });

    py.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    py.on('close', async (code) => {
      if (code !== 0) {
        return res.status(500).json({ success: false, message: 'Scraper failed', stderr });
      }

      // import into DB
      const prisma = req.prisma;
      const categoryCache = new Map();
      let createdQuestions = 0;

      for (const it of items) {
        const catName = it.category?.trim();
        if (!catName) continue;

        let category = categoryCache.get(catName);
        if (!category) {
          category = await prisma.category.upsert({
            where: { name: catName },
            update: {},
            create: { name: catName, description: null }
          });
          categoryCache.set(catName, category);
        }

        const existing = await prisma.question.findFirst({
          where: {
            categoryId: category.id,
            questionText: it.questionText
          }
        });
        if (existing) continue;

        const q = await prisma.question.create({
          data: {
            categoryId: category.id,
            difficulty: it.difficulty ?? 3,
            questionText: it.questionText,
            explanation: null,
            isActive: true
          }
        });

        const answers = Array.isArray(it.answers) ? it.answers : [];
        const correct = it.correctAnswer;
        let order = 1;
        for (const ans of answers) {
          await prisma.answer.create({
            data: {
              questionId: q.id,
              answerText: ans,
              isCorrect: ans === correct,
              order: order++
            }
          });
        }
        createdQuestions += 1;
      }

      res.json({ success: true, scraped: items.length, createdQuestions });
      
      addNotification('admin', `Scraper completed! Added ${createdQuestions} new questions to the database.`, 'success');
    });
  } catch (err) {
    console.error('Scrape trigger error', err);
    res.status(500).json({ success: false, message: 'Internal error' });
  }
});

// List questions with optional search, pagination
router.get('/questions', async (req, res) => {
  try {
    const prisma = req.prisma;
    const search = (req.query.search || '').toString().trim();
    const take = Math.min(parseInt(req.query.limit || '200', 10), 500);
    const skip = Math.max(parseInt(req.query.offset || '0', 10), 0);

    const where = search
      ? {
          OR: [
            { questionText: { contains: search, mode: 'insensitive' } },
            { category: { name: { contains: search, mode: 'insensitive' } } },
            { answers: { some: { answerText: { contains: search, mode: 'insensitive' } } } }
          ]
        }
      : {};

    const [total, questions] = await Promise.all([
      prisma.question.count({ where }),
      prisma.question.findMany({
        where,
        include: {
          category: true,
          answers: { orderBy: { order: 'asc' } }
        },
        orderBy: { id: 'desc' },
        skip,
        take
      })
    ]);

    const data = questions.map(q => ({
      id: q.id,
      category: q.category?.name || null,
      difficulty: q.difficulty,
      questionText: q.questionText,
      correctAnswer: q.answers.find(a => a.isCorrect)?.answerText || null,
      answers: q.answers.map(a => a.answerText)
    }));

    res.json({ success: true, total, data });
  } catch (err) {
    console.error('Admin GET /questions error', err);
    res.status(500).json({ success: false, message: 'Failed to fetch questions' });
  }
});

// Update a question (includes category upsert and answers replace)
router.put('/questions/:id', async (req, res) => {
  const questionId = parseInt(req.params.id, 10);
  if (Number.isNaN(questionId)) return res.status(400).json({ success: false, message: 'Invalid ID' });

  const { category, difficulty, questionText, correctAnswer, answers } = req.body || {};
  if (!questionText || !Array.isArray(answers) || answers.length === 0) {
    return res.status(400).json({ success: false, message: 'Missing required fields' });
  }

  try {
    const prisma = req.prisma;
    const existing = await prisma.question.findUnique({ where: { id: questionId } });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    const categoryRecord = category
      ? await prisma.category.upsert({
          where: { name: category },
          update: {},
          create: { name: category, description: null }
        })
      : null;

    await prisma.$transaction(async (tx) => {
      await tx.answer.deleteMany({ where: { questionId } });

      await tx.question.update({
        where: { id: questionId },
        data: {
          ...(categoryRecord && { categoryId: categoryRecord.id }),
          ...(typeof difficulty === 'number' && { difficulty }),
          questionText
        }
      });

      let order = 1;
      for (const ansText of answers) {
        await tx.answer.create({
          data: {
            questionId,
            answerText: ansText,
            isCorrect: ansText === correctAnswer,
            order: order++
          }
        });
      }
    });

    res.json({ success: true });
    
    addNotification('admin', `Question #${questionId} has been updated successfully.`, 'info');
  } catch (err) {
    console.error('Admin PUT /questions/:id error', err);
    const message = err?.message || 'Failed to update question';
    res.status(500).json({ success: false, message });
  }
});

// Delete a question
router.delete('/questions/:id', async (req, res) => {
  const questionId = parseInt(req.params.id, 10);
  if (Number.isNaN(questionId)) return res.status(400).json({ success: false, message: 'Invalid ID' });
  try {
    const prisma = req.prisma;
    const existing = await prisma.question.findUnique({ where: { id: questionId } });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    try {
      await prisma.$transaction(async (tx) => {
        await tx.answer.deleteMany({ where: { questionId } });
        // Attempt to remove any potential join references if schema uses them
        try { await tx.matchQuestion?.deleteMany?.({ where: { questionId } }); } catch (_) {}
        await tx.question.delete({ where: { id: questionId } });
      });
      res.json({ success: true });
      
      // Send admin action notification
      addNotification('admin', `Question #${id} has been deleted successfully.`, 'info');
    } catch (inner) {
      // Handle likely foreign key constraint
      if (inner?.code === 'P2003' || inner?.meta?.field_name?.includes?.('questionId')) {
        return res.status(409).json({ success: false, message: 'Cannot delete: question is in use by matches' });
      }
      console.error('Admin DELETE /questions/:id tx error', inner);
      return res.status(500).json({ success: false, message: inner?.message || 'Failed to delete question' });
    }
  } catch (err) {
    console.error('Admin DELETE /questions/:id error', err);
    res.status(500).json({ success: false, message: err?.message || 'Failed to delete question' });
  }
});

// Categories with counts and optional search
router.get('/categories', async (req, res) => {
  try {
    const prisma = req.prisma;
    const search = (req.query.search || '').toString().trim();
    const where = search ? { name: { contains: search, mode: 'insensitive' } } : {};

    const categories = await prisma.category.findMany({
      where,
      include: { _count: { select: { questions: true } } },
      orderBy: { name: 'asc' }
    });

    const data = categories.map(c => ({
      name: c.name,
      questionCount: c._count.questions
    }));

    res.json({ success: true, data });
  } catch (err) {
    console.error('Admin GET /categories error', err);
    res.status(500).json({ success: false, message: 'Failed to fetch categories' });
  }
});

// Matches overview for admin with optional search on title/creator
router.get('/matches', async (req, res) => {
  try {
    const prisma = req.prisma;
    const search = (req.query.search || '').toString().trim();
    const take = Math.min(parseInt(req.query.limit || '100', 10), 200);
    const skip = Math.max(parseInt(req.query.offset || '0', 10), 0);

    const where = search
      ? {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { creator: { username: { contains: search, mode: 'insensitive' } } }
          ]
        }
      : {};

    const matches = await prisma.match.findMany({
      where,
      include: {
        category: true,
        creator: { select: { username: true } },
        participants: true
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take
    });

    const data = matches.map(m => ({
      id: m.id,
      title: m.title,
      categories: [m.category?.name].filter(Boolean),
      creator: m.creator?.username || 'Unknown',
      participants: m.participants.length,
      status: m.status,
      winner: null
    }));

    res.json({ success: true, data });
  } catch (err) {
    console.error('Admin GET /matches error', err);
    res.status(500).json({ success: false, message: 'Failed to fetch matches' });
  }
});

export default router;
