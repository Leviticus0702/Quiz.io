import express from 'express';
import jwt from 'jsonwebtoken';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Create a new match with invited players - UPDATED FOR MULTIPLE CATEGORIES
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { title, categories, invitedPlayers, isPublic } = req.body;
    const prisma = req.prisma;

    console.log('[API] Creating match:', { title, categories, invitedPlayers, isPublic });

    // Validate input
    if (!title || !categories || categories.length === 0) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        message: 'Title and at least one category are required' 
      });
    }

    // IMPORTANT: Validate exactly 4 categories
    if (categories.length !== 4) {
      return res.status(400).json({
        error: 'Invalid number of categories',
        message: 'You must select exactly 4 categories'
      });
    }

    // For private matches, require at least one invited player
    if (!isPublic && (!invitedPlayers || invitedPlayers.length === 0)) {
      return res.status(400).json({
        error: 'Missing invited players',
        message: 'Private matches require at least one invited player'
      });
    }

    // Check if match title already exists
    const existingMatch = await prisma.match.findUnique({
      where: { title }
    });

    if (existingMatch) {
      return res.status(400).json({
        error: 'Match title already exists',
        message: 'Please choose a different match name'
      });
    }

    // Verify all categories exist and have enough questions
    const categoryRecords = await Promise.all(
      categories.map(async (categoryName) => {
        let category = await prisma.category.findUnique({
          where: { name: categoryName },
          include: {
            questions: {
              where: { isActive: true },
              include: {
                answers: true
              }
            }
          }
        });

        if (!category) {
          category = await prisma.category.create({
            data: {
              name: categoryName,
              description: `${categoryName} questions`,
              isActive: true
            },
            include: {
              questions: {
                where: { isActive: true },
                include: {
                  answers: true
                }
              }
            }
          });
        }

        return category;
      })
    );

    console.log('[API] Found/created categories:', categoryRecords.map(c => c.name));

    // ✅ VALIDATION: Check if each category has at least 5 questions
    const insufficientCategories = [];
    for (const category of categoryRecords) {
      const questionCount = category.questions.length;
      if (questionCount < 5) {
        insufficientCategories.push({
          category: category.name,
          available: questionCount,
          needed: 5
        });
      }
    }

    // ❌ If any category doesn't have enough questions, reject the match creation
    if (insufficientCategories.length > 0) {
      const errorMessage = insufficientCategories
        .map(ic => `${ic.category}: ${ic.available}/5 questions`)
        .join(', ');

      console.error('[API] ❌ Insufficient questions:', insufficientCategories);

      return res.status(400).json({
        error: 'Insufficient questions',
        message: `Cannot create match. The following categories don't have enough questions: ${errorMessage}`,
        details: insufficientCategories
      });
    }

    // Use the first category as the main category (for backwards compatibility)
    const primaryCategory = categoryRecords[0];

    // Create match in database
    const match = await prisma.match.create({
      data: {
        title,
        categoryId: primaryCategory.id,
        creatorId: req.user.id,
        status: 'WAITING',
        maxPlayers: 10,
        isPublic: isPublic === true,
      }
    });

    console.log('[API] ✅ Match created:', match.id, 'Public:', match.isPublic);

    // Create match participants - add creator first
    const participantsToCreate = [
      {
        matchId: match.id,
        userId: req.user.id,
        score: 0
      }
    ];

    // Add invited players (only for private matches)
    if (!isPublic && invitedPlayers && Array.isArray(invitedPlayers) && invitedPlayers.length > 0) {
      for (const playerId of invitedPlayers) {
        if (playerId === req.user.id) {
          continue;
        }

        const user = await prisma.user.findUnique({
          where: { id: playerId }
        });

        if (user) {
          participantsToCreate.push({
            matchId: match.id,
            userId: playerId,
            score: 0
          });
        }
      }
    }

    // Create all participants
    if (participantsToCreate.length > 0) {
      await prisma.matchParticipant.createMany({
        data: participantsToCreate,
        skipDuplicates: true
      });
    }

    console.log('[API] Participants added:', participantsToCreate.length);

    // Pre-load and assign questions for all categories (5 per category = 20 total)
    let questionOrder = 1;
    let totalQuestionsAdded = 0;
    
    for (const category of categoryRecords) {
      // Get 5 random questions from this category
      const questions = category.questions.filter(q => 
        q.isActive && 
        q.answers && 
        q.answers.length >= 2 // Ensure question has at least 2 answers
      );

      if (questions.length < 5) {
        console.warn(`[API] ⚠️ Category ${category.name} has only ${questions.length} valid questions`);
      }

      // Shuffle and take 5 questions
      const shuffled = questions.sort(() => Math.random() - 0.5);
      const selectedQuestions = shuffled.slice(0, Math.min(5, questions.length));

      // Create MatchQuestion entries
      for (const question of selectedQuestions) {
        await prisma.matchQuestion.create({
          data: {
            matchId: match.id,
            questionId: question.id,
            order: questionOrder++,
            points: 100
          }
        });
        totalQuestionsAdded++;
      }

      console.log(`[API] ✅ Added ${selectedQuestions.length} questions from ${category.name}`);
    }

    console.log(`[API] ✅ Total questions added: ${totalQuestionsAdded}/20`);

    res.status(201).json({
      matchId: match.id,
      title: match.title,
      categories: categories,
      isPublic: match.isPublic,
      createdAt: match.createdAt,
      invitedPlayers: isPublic ? [] : invitedPlayers,
      totalQuestions: totalQuestionsAdded
    });

  } catch (error) {
    console.error('[API] Error creating match:', error);
    res.status(500).json({ 
      error: 'Failed to create match',
      message: error.message 
    });
  }
});

// Get all available matches for current user
router.get('/available', authenticateToken, async (req, res) => {
  try {
    const prisma = req.prisma;
    const userId = req.user.id;

    console.log('[API] Fetching available matches for user:', userId);

    // Find matches where:
    // 1. User is a participant (invited to private match)
    // 2. OR match is public
    // AND status is WAITING
    const matches = await prisma.match.findMany({
      where: {
        status: 'WAITING',
        OR: [
          {
            isPublic: true
          },
          {
            AND: [
              { isPublic: false },
              {
                participants: {
                  some: {
                    userId: userId
                  }
                }
              }
            ]
          }
        ]
      },
      include: {
        category: {
          select: {
            name: true
          }
        },
        creator: {
          select: {
            id: true,
            username: true,
            avatar: true
          }
        },
        participants: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    console.log('[API] Found matches:', matches.length);

    // Format the response
    const formattedMatches = matches.map(match => ({
      matchId: match.id,
      title: match.title,
      category: match.category.name,
      isPublic: match.isPublic,
      creator: {
        id: match.creator.id,
        username: match.creator.username,
        avatar: match.creator.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${match.creator.username}`
      },
      participants: match.participants.map(p => ({
        id: p.user.id,
        username: p.user.username,
        avatar: p.user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${p.user.username}`
      })),
      participantCount: match.participants.length,
      maxPlayers: match.maxPlayers,
      status: match.status,
      createdAt: match.createdAt
    }));

    res.json({
      success: true,
      matches: formattedMatches
    });

  } catch (error) {
    console.error('[API] Error fetching available matches:', error);
    res.status(500).json({
      error: 'Failed to fetch available matches',
      message: error.message
    });
  }
});

// Get match results
router.get('/:matchId/results', authenticateToken, async (req, res) => {
  try {
    const { matchId } = req.params;
    const prisma = req.prisma;

    console.log('[API] Fetching results for match:', matchId);

    const match = await prisma.match.findUnique({
      where: { id: parseInt(matchId) },
      include: {
        category: {
          select: {
            name: true,
            description: true
          }
        },
        creator: {
          select: {
            username: true
          }
        },
        participants: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true
              }
            }
          },
          orderBy: {
            score: 'desc'
          }
        }
      }
    });

    if (!match) {
      return res.status(404).json({
        error: 'Match not found',
        message: `No match found with ID ${matchId}`
      });
    }

    console.log('[API] Match found:', match.title);
    console.log('[API] Participants:', match.participants.length);

    res.json({
      matchId: match.id,
      title: match.title,
      status: match.status,
      category: match.category,
      creator: match.creator.username,
      startTime: match.startTime,
      endTime: match.endTime,
      participants: match.participants.map((p, index) => ({
        rank: index + 1,
        userId: p.user.id,
        user: {
          username: p.user.username,
          avatar: p.user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${p.user.username}`
        },
        score: p.score,
        joinedAt: p.joinedAt,
        finishedAt: p.finishedAt
      }))
    });

  } catch (error) {
    console.error('[API] Error fetching match results:', error);
    res.status(500).json({
      error: 'Failed to fetch match results',
      message: error.message
    });
  }
});

// Get match details (for lobby/general info)
router.get('/:matchId', authenticateToken, async (req, res) => {
  try {
    const { matchId } = req.params;
    const prisma = req.prisma;

    const match = await prisma.match.findUnique({
      where: { id: parseInt(matchId) },
      include: {
        category: true,
        creator: {
          select: {
            username: true
          }
        },
        participants: {
          include: {
            user: {
              select: {
                username: true,
                avatar: true
              }
            }
          }
        }
      }
    });

    if (!match) {
      return res.status(404).json({
        error: 'Match not found'
      });
    }

    res.json({
      matchId: match.id,
      title: match.title,
      status: match.status,
      category: match.category.name,
      creator: match.creator.username,
      isPublic: match.isPublic,
      participants: match.participants.map(p => ({
        username: p.user.username,
        avatar: p.user.avatar,
        score: p.score
      }))
    });

  } catch (error) {
    console.error('Error fetching match:', error);
    res.status(500).json({
      error: 'Failed to fetch match',
      message: error.message
    });
  }
});

export default router;