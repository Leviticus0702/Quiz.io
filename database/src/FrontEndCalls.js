const prisma = require('./prisma');
import express from 'express';
const router = express.Router();
const bcrypt = require('bcrypt');

//[GET] /api/profile/{id}
router.get('/profile/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  const [profile,scores,games] = await Promise.all([
    prisma.user.findUnique({
    where: { 
        id: id,
    },
    select: {
        username: true,
        avatar: true,
        email: true,
        dateJoined: true,
    },
}),
    prisma.matchParticipant.aggregate({
    where: {
        userId: id,
        },     
    _sum: {
        score: true,
    },
    _avg: {
        score: true,
    },
    _max: {
        score: true,
    },
      
    }),
    prisma.$queryRaw`
      SELECT 
        COUNT(*) as total,
        COUNT(*) FILTER (
          WHERE mp.score = (
            SELECT MAX(score) 
            FROM "MatchParticipant" mp2 
            WHERE mp2."matchId" = mp."matchId"
          )
        ) as wins
      FROM "MatchParticipant" mp
      INNER JOIN "Match" m ON m.id = mp."matchId"
      WHERE mp."userId" = ${id}
        AND m.status = 'COMPLETED'
    `
  ]);
  if (!profile) {
  return res.status(404).json({ error: 'Not found' });
  }
  res.status(200).json({profile,scores,games: {
    total: Number(games[0].total),
    wins: Number(games[0].wins)
  }
});
});

//[GET] /api/dashProfile/{id}
router.get('/dashProfile/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  const [profile,score,games] = await Promise.all([
    prisma.user.findUnique({
    where: { 
        id: id,
    },
    select: {
        username: true,
        email: true,
        avatar: true,
    },
}),
    prisma.matchParticipant.aggregate({
    _max: {
        score: true,
        
    },
    where: {
            userId: id,
        },   
    }),

    prisma.$queryRaw`
      SELECT 
        COUNT(*) as total,
        COUNT(*) FILTER (
          WHERE mp.score = (
            SELECT MAX(score) 
            FROM "MatchParticipant" mp2 
            WHERE mp2."matchId" = mp."matchId"
          )
        ) as wins
      FROM "MatchParticipant" mp
      INNER JOIN "Match" m ON m.id = mp."matchId"
      WHERE mp."userId" = ${id}
        AND m.status = 'COMPLETED'
    `

  ]);
  if (!profile) {
  return res.status(404).json({ error: 'Not found' });
  }
  res.status(200).json({profile,scores,games: {
    total: Number(games[0].total),
    wins: Number(games[0].wins)
  }
});
});

router.get('/login/:user/:password', async (req, res) => {
    const username = req.params.user;
    const password = req.params.password;
    const auth = prisma.findUnique({
        where: {
            username: username,
            password: password
        },
    })
    if (!auth) {
        return res.status(404).json({error: "Not Found"});
    }
    res.status(200).json(auth);
});

router.post('/signup/:user/:password/:email', async (req, res) => {
    const username = req.params.user;
    const password = req.params.password;
    const email = req.params.email;
    const checkUser = prisma.findUnique({
        where: {
            username: username,
        },
    })
    const checkEmail = prisma.findUnique({
            where: {
                email: email,
            },
        })
        if (checkEmail) {
        return res.status(500).json({error: 'email al ready used'});
        }
    if (checkUser) {
        
        return res.status(500).json({error: 'Username already exists'});
    }
    const newUser = prisma.user.create({
        username: username,
        email: email,
        password: password
    })
    res.status(200).json(newUser);//this returns so that its immediately loaded after sign up

});

// GET /api/getMyMatches
router.get('/getMyMatches/:id', async (req, res) => {
  const id = req.params.id;
  
  // Get all matches the user participated in
  const myParticipations = await prisma.matchParticipant.findMany({
    where: {
      userId: userId,
      match: {
        status: 'COMPLETED'
      }
    },
    include: {
      match: {
        select: {
          id: true,
          startTime: true,
          endTime: true
        }
      }
    },
    orderBy: {
      match: {
        endTime: 'desc'
      }
    }
  });

  // For each match, get all participants to determine rank and winner
  const matchIds = myParticipations.map(p => p.matchId);
  
  const allParticipants = await prisma.matchParticipant.findMany({
    where: {
      matchId: { in: matchIds }
    },
    include: {
      user: {
        select: {
          username: true
        }
      }
    },
    orderBy: {
      score: 'desc'
    }
  });

  // Build response
  const result = myParticipations.map(myParticipation => {
    // Get all participants for this match, sorted by score
    const matchParticipants = allParticipants
      .filter(p => p.matchId === myParticipation.matchId)
      .sort((a, b) => b.score - a.score);
    
    // Find my rank
    const myRank = matchParticipants.findIndex(p => p.userId === userId) + 1;
    
    // Get winner (first in sorted list)
    const winner = matchParticipants[0];
    
    return {
      matchId: myParticipation.matchId.toString(),
      date: myParticipation.match.endTime || myParticipation.match.startTime,
      myRank: myRank,
      myScore: myParticipation.score,
      winner: winner.user.username,
      winnerScore: winner.score
    };
  });

  res.json(result);
});

//my idea for this is that we have a page that has their data filled out and they replace the blocks they wanna update
router.patch('/updateProfile/:id/:username/:password', async (req, res) => {
    const username = req.params.user;
    const password = req.params.password;
    const email = req.params.email;
    const checkUser = prisma.findUnique({
        where: {
            username: username,
        },
    })
    const checkEmail = prisma.findUnique({
            where: {
                email: email,
            },
        })
        if (checkEmail) {
        return res.status(500).json({error: 'email al ready used'});
        }
    if (checkUser) {
        
        return res.status(500).json({error: 'Username already exists'});
    }
  const updateData = {};
  if (username !== undefined) updateData.username = username;
  if (email !== undefined) updateData.email = email;
  if (password !== undefined) updateData.avatar = password;
    const updated = prisma.user.update({
        where: {
            id: id,
        },
        data: updateData
    });
    res.json(updated);
});

router.get('/getLeaderboard', async (req, res) => {
  const filter = req.query.filter || 'none';
  
  // Calculate date filter
  let dateFilter = {};
  const now = new Date();
  
  switch(filter) {
    case 'today':
      const startOfToday = new Date(now.setHours(0, 0, 0, 0));
      dateFilter = { gte: startOfToday };
      break;
    case 'last week':
      const weekAgo = new Date(now.setDate(now.getDate() - 7));
      dateFilter = { gte: weekAgo };
      break;
    case 'last month':
    case 'last 30 days':
      const monthAgo = new Date(now.setDate(now.getDate() - 30));
      dateFilter = { gte: monthAgo };
      break;
    case 'none':
    default:
      dateFilter = undefined;
      break;
  }
  
  // Build the where clause for matches
  const matchWhere = {
    status: 'COMPLETED',
    ...(dateFilter && { endTime: dateFilter })
  };
  
  // Get all participants from filtered matches
  const participants = await prisma.matchParticipant.findMany({
    where: {
      match: matchWhere
    },
    include: {
      user: {
        select: {
          username: true
        }
      },
      match: {
        include: {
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
  
  // Group by user and calculate stats
  const userStats = {};
  
  participants.forEach(p => {
    const userId = p.userId;
    const username = p.user.username;
    
    if (!userStats[userId]) {
      userStats[userId] = {
        username: username,
        totalScore: 0,
        highestScore: 0,
        gamesPlayed: 0,
        totalDifficulty: 0,
        questionCount: 0
      };
    }
    
    userStats[userId].totalScore += p.score;
    userStats[userId].highestScore = Math.max(userStats[userId].highestScore, p.score);
    userStats[userId].gamesPlayed += 1;
    
    // Calculate average difficulty from match questions
    p.match.questions.forEach(mq => {
      userStats[userId].totalDifficulty += mq.question.difficulty;
      userStats[userId].questionCount += 1;
    });
  });
  
  // Format result
  const leaderboard = Object.values(userStats).map(stats => ({
    username: stats.username,
    averageDifficulty: stats.questionCount > 0 
      ? parseFloat((stats.totalDifficulty / stats.questionCount).toFixed(2))
      : 0,
    highestScore: stats.highestScore,
    gamesPlayed: stats.gamesPlayed
  }))
  .sort((a, b) => b.highestScore - a.highestScore); // Sort by highest score
  
  res.json(leaderboard);
})





