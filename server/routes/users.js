import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { addNotification } from '../websockets/server.js';

const router = express.Router();

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Register
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validate input
    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide username, email, and password'
      });
    }

    // Check if user already exists
    const existingUser = await req.prisma.user.findFirst({
      where: {
        OR: [
          { username },
          { email }
        ]
      }
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Username or email already exists'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user in database
    const user = await req.prisma.user.create({
      data: {
        username,
        email,
        password: hashedPassword
      }
    });

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, username: user.username }, 
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      token,
      user: { 
        id: user.id, 
        username: user.username, 
        email: user.email,
        avatar: user.avatar,
        dateJoined: user.dateJoined
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed'
    });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide username and password'
      });
    }

    // Find user in database
    const user = await req.prisma.user.findUnique({
      where: { username }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password'
      });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, username: user.username }, 
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      token,
      user: { 
        id: user.id, 
        username: user.username, 
        email: user.email,
        avatar: user.avatar,
        dateJoined: user.dateJoined
      }
    });

    addNotification(user.id, `Welcome back, ${user.username}! You have successfully logged in.`, 'success');
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed'
    });
  }
});

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access token required'
    });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({
        success: false,
        message: 'Invalid or expired token'
      });
    }
    req.user = user;
    next();
  });
};

// Get current user
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await req.prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        username: true,
        email: true,
        avatar: true,
        dateJoined: true
      }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token user'
      });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user'
    });
  }
});

// Logout (client-side token removal)
router.post('/logout', (req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully'
  });
});

// Get user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await req.prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        username: true,
        email: true,
        avatar: true,
        dateJoined: true
      }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get user statistics
    const matchParticipations = await req.prisma.matchParticipant.findMany({
      where: { userId: req.user.id },
      include: {
        match: true
      }
    });

    const gamesPlayed = matchParticipations.length;
    const gamesWon = matchParticipations.filter(p => 
      p.match.status === 'COMPLETED' && p.score === Math.max(...matchParticipations.map(mp => mp.score))
    ).length;
    
    const totalScore = matchParticipations.reduce((sum, p) => sum + p.score, 0);
    const averageScore = gamesPlayed > 0 ? totalScore / gamesPlayed : 0;
    const highestScore = gamesPlayed > 0 ? Math.max(...matchParticipations.map(p => p.score)) : 0;

    res.json({
      success: true,
      profile: {
        username: user.username,
        avatarUrl: user.avatar,
        email: user.email,
        gamesPlayed,
        gamesWon,
        totalScore,
        averageScore,
        highestScore,
        memberSince: user.dateJoined
      }
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile'
    });
  }
});

// Update avatar URL for current user
router.put('/avatar', authenticateToken, async (req, res) => {
  try {
    const { avatarSkinRef } = req.body || {};
    if (!avatarSkinRef || typeof avatarSkinRef !== 'string') {
      return res.status(400).json({ success: false, message: 'avatarSkinRef is required' });
    }

    // Store single reference string in avatar column, e.g. "avatar=12;skin=4"
    const updated = await req.prisma.user.update({
      where: { id: req.user.id },
      data: { avatar: avatarSkinRef }
    });

    res.json({ success: true, avatar: updated.avatar });
    
    addNotification(req.user.id, 'Your profile has been updated successfully!', 'info');
  } catch (error) {
    console.error('Error updating avatar:', error);
    res.status(500).json({ success: false, message: 'Failed to update avatar' });
  }
});

// Get user's match history
router.get('/matches', authenticateToken, async (req, res) => {
  try {
    const matchParticipations = await req.prisma.matchParticipant.findMany({
      where: { userId: req.user.id },
      include: {
        match: {
          include: {
            participants: {
              include: {
                user: {
                  select: {
                    username: true
                  }
                }
              }
            }
          }
        }
      },
      orderBy: {
        joinedAt: 'desc'
      }
    });

    const matches = matchParticipations.map(participation => {
      const match = participation.match;
      const allParticipants = match.participants;
      const sortedParticipants = allParticipants.sort((a, b) => b.score - a.score);
      const userRank = sortedParticipants.findIndex(p => p.userId === req.user.id) + 1;
      const winner = sortedParticipants[0];
      
      return {
        matchId: match.id,
        date: participation.joinedAt,
        myRank: userRank,
        myScore: participation.score,
        winner: winner.user.username,
        winnerScore: winner.score
      };
    });

    res.json({
      success: true,
      matches
    });
  } catch (error) {
    console.error('Error fetching match history:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch match history'
    });
  }
});

// Get all users (for testing - remove in production)
router.get('/', async (req, res) => {
  try {
    const users = await req.prisma.user.findMany({
      select: {
        id: true,
        username: true,
        email: true,
        avatar: true,
        dateJoined: true
      }
    });
    
    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch users'
    });
  }
});

router.get('/getLeaderboard', authenticateToken, async (req, res) => {
  try {
    const filter = req.query.filter || 'none';
    const type = req.query.type || 'accumulated'; // 'accumulated' or 'highest'
    const prisma = req.prisma;
    
    console.log('='.repeat(60));
    console.log('[API] 📊 Fetching Leaderboard');
    console.log('[API] Filter:', filter);
    console.log('[API] Type:', type);
    console.log('='.repeat(60));
    
    // Calculate date filter
    let dateFilter = undefined;
    
    switch(filter) {
      case 'today':
        // Get start of current day (midnight)
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        dateFilter = { gte: startOfToday };
        console.log('[API] ✅ Daily Filter - Start:', startOfToday.toISOString());
        break;
        
      case 'last week':
        // Get date 7 days ago
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        weekAgo.setHours(0, 0, 0, 0);
        dateFilter = { gte: weekAgo };
        console.log('[API] ✅ Weekly Filter - Start:', weekAgo.toISOString());
        break;
        
      case 'last month':
        // Get date 30 days ago
        const monthAgo = new Date();
        monthAgo.setDate(monthAgo.getDate() - 30);
        monthAgo.setHours(0, 0, 0, 0);
        dateFilter = { gte: monthAgo };
        console.log('[API] ✅ Monthly Filter - Start:', monthAgo.toISOString());
        break;
        
      case 'none':
      default:
        dateFilter = undefined;
        console.log('[API] ✅ All Time Filter (no date restriction)');
        break;
    }
    
    // Build the where clause for matches
    const matchWhere = {
      status: 'COMPLETED',
      ...(dateFilter && { endTime: dateFilter })
    };
    
    console.log('[API] Match Query:', JSON.stringify(matchWhere, null, 2));
    
    // Get all participants from filtered matches
    const participants = await prisma.matchParticipant.findMany({
      where: {
        match: matchWhere
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true
          }
        },
        match: {
          select: {
            id: true,
            endTime: true,
            status: true,
            questions: {
              include: {
                question: {
                  select: {
                    difficulty: true
                  }
                }
              }
            }
          }
        }
      }
    });
    
    console.log('[API] 📋 Found', participants.length, 'match participations');
    
    if (participants.length === 0) {
      console.log('[API] ⚠️ No completed matches found for filter:', filter);
      console.log('='.repeat(60));
      return res.json([]);
    }
    
    // Log some sample matches for debugging
    if (participants.length > 0) {
      const sampleMatch = participants[0].match;
      console.log('[API] Sample Match End Time:', sampleMatch.endTime);
      console.log('[API] Sample Match Status:', sampleMatch.status);
    }
    
    // Group by user and calculate stats
    const userStats = {};
    
    participants.forEach(p => {
      const userId = p.userId;
      const username = p.user.username;
      
      if (!userStats[userId]) {
        userStats[userId] = {
          userId: userId,
          username: username,
          avatar: p.user.avatar,
          totalScore: 0,
          highestScore: 0,
          gamesPlayed: 0,
          totalDifficulty: 0,
          questionCount: 0,
          gamesWon: 0
        };
      }
      
      // Accumulate total score across all matches
      userStats[userId].totalScore += p.score;
      
      // Track highest single match score
      userStats[userId].highestScore = Math.max(userStats[userId].highestScore, p.score);
      
      // Count games played
      userStats[userId].gamesPlayed += 1;
      
      // Calculate average difficulty from match questions
      if (p.match.questions) {
        p.match.questions.forEach(mq => {
          if (mq.question) {
            userStats[userId].totalDifficulty += mq.question.difficulty;
            userStats[userId].questionCount += 1;
          }
        });
      }
    });
    
    // Calculate wins for each user
    const matchScores = {};
    participants.forEach(p => {
      if (!matchScores[p.matchId]) {
        matchScores[p.matchId] = [];
      }
      matchScores[p.matchId].push({
        userId: p.userId,
        score: p.score
      });
    });
    
    // Determine winner of each match
    Object.entries(matchScores).forEach(([matchId, scores]) => {
      const maxScore = Math.max(...scores.map(s => s.score));
      const winners = scores.filter(s => s.score === maxScore && s.score > 0);
      
      winners.forEach(winner => {
        if (userStats[winner.userId]) {
          userStats[winner.userId].gamesWon += 1;
        }
      });
    });
    
    // Format leaderboard data
    const leaderboard = Object.values(userStats)
      .map(stats => ({
        userId: stats.userId,
        username: stats.username,
        avatar: stats.avatar,
        // Use accumulated score or highest score based on type
        score: type === 'accumulated' ? stats.totalScore : stats.highestScore,
        totalScore: stats.totalScore,
        highestScore: stats.highestScore,
        averageDifficulty: stats.questionCount > 0 
          ? parseFloat((stats.totalDifficulty / stats.questionCount).toFixed(2))
          : 0,
        gamesPlayed: stats.gamesPlayed,
        gamesWon: stats.gamesWon,
        winRate: stats.gamesPlayed > 0 
          ? parseFloat(((stats.gamesWon / stats.gamesPlayed) * 100).toFixed(1))
          : 0
      }))
      // Sort by the selected score type
      .sort((a, b) => b.score - a.score);
    
    console.log('[API] 🏆 Leaderboard Results:', leaderboard.length, 'users');
    console.log('[API] Top 3:', leaderboard.slice(0, 3).map(u => 
      `${u.username}: ${u.score} pts (${u.gamesPlayed} games)`
    ));
    console.log('='.repeat(60));
    
    res.json(leaderboard);
    
  } catch (error) {
    console.error('[API] ❌ Error fetching leaderboard:', error);
    console.error('[API] Stack:', error.stack);
    console.log('='.repeat(60));
    res.status(500).json({
      success: false,
      message: 'Failed to fetch leaderboard',
      error: error.message
    });
  }
});

export default router;