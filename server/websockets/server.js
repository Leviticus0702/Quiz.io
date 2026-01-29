import { WebSocketServer } from 'ws';
import jwt from 'jsonwebtoken';
import url from 'url';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

const onlineUsers = new Map(); 

// Store active connections
const lobbies = new Map(); // matchId -> Set of clients
const matches = new Map(); // matchId -> game state
const userConnections = new Map(); // userId -> ws connection
const notifications = new Map(); // userId -> Array of notifications

export const setupWebSocket = (server, prisma) => {
  const wss = new WebSocketServer({ 
    server, 
    path: '/ws',
    verifyClient: (info, callback) => {
      console.log('[WebSocket] Client attempting to connect from:', info.origin);
      callback(true); // Accept all connections
    },
    perMessageDeflate: false,
    clientTracking: true,
    maxPayload: 100 * 1024 * 1024, // 100MB
  });

  wss.on('connection', (ws, req) => {
    console.log('[WebSocket] 🔌 New connection attempt from:', req.socket.remoteAddress);
    
    const params = url.parse(req.url, true).query;
    const token = params.token;

    if (!token) {
      console.error('[WebSocket] No token provided in connection');
      ws.send(JSON.stringify({ type: 'error', message: 'Token required' }));
      ws.close(1008, 'Token required');
      return;
    }

    // Authenticate user
    try {
      console.log('[WebSocket] Verifying token...');
      const user = jwt.verify(token, JWT_SECRET);
      
      ws.userId = user.id;
      ws.username = user.username;
      ws.isAlive = true;
      ws.currentLobby = null;
      ws.currentMatch = null;
      ws.ready = false;
      ws.missedPings = 0; // Track missed pings
      ws.status = 'online'; 
      
      // If user already has a connection, close the old one
      const existingConnection = userConnections.get(user.id);
      if (existingConnection && existingConnection.readyState === 1) {
        console.log(`[WebSocket] Closing existing connection for ${user.username}`);
        existingConnection.close(1000, 'New connection established');
      }
      onlineUsers.set(user.id, {
      userId: user.id,
      username: user.username,
      status: 'online',
      ws: ws
    });
      
      // Store new connection
      userConnections.set(user.id, ws);
      
      console.log(`[WebSocket] User ${user.username} (ID: ${user.id}) authenticated successfully`);
      
      // Heartbeat - respond to pongs
      ws.on('pong', () => {
        ws.isAlive = true;
        ws.missedPings = 0;
      });

      // Handle incoming messages
      ws.on('message', (data) => {
        try {
          const message = JSON.parse(data);
          console.log(`[WebSocket] Message from ${ws.username}:`, message.type);
          handleMessage(ws, message, wss, prisma);
        } catch (err) {
          console.error('[WebSocket] Error parsing message:', err);
          safeWSend(ws, { type: 'error', message: 'Invalid message format' });
        }
      });

      // Handle disconnect
      ws.on('close', (code, reason) => {
        console.log(`[WebSocket] User ${ws.username} disconnected - Code: ${code}, Reason: ${reason || 'None'}`);
        broadcastOnlineUsers(wss);
        handleDisconnect(ws, wss, prisma);
      });

      // Handle errors - DON'T CLOSE CONNECTION
      ws.on('error', (error) => {
        console.error(`[WebSocket] Error for user ${ws.username}:`, error.message);
        // Don't close connection, just log the error
      });

      // Send connection confirmation
      safeWSend(ws, { 
        type: 'connected', 
        userId: user.id,
        username: user.username
      });
      broadcastOnlineUsers(wss);  

    } catch (err) {
      console.error('[WebSocket] Authentication failed:', err.message);
      ws.send(JSON.stringify({ type: 'error', message: 'Authentication failed: ' + err.message }));
      ws.close(1008, 'Authentication failed');
    }
  });

  // Heartbeat interval - FIXED VERSION
  const heartbeatInterval = setInterval(() => {
    wss.clients.forEach((ws) => {
      // Skip if not authenticated yet
      if (!ws.username) return;
      
      // Skip if connection is not OPEN
      if (ws.readyState !== 1) return;

      // Increment missed pings
      if (!ws.isAlive) {
        ws.missedPings = (ws.missedPings || 0) + 1;
        
        // Only terminate after 3 missed pings (90 seconds of no response)
        if (ws.missedPings >= 3) {
          console.log(`[WebSocket] Terminating inactive connection for user ${ws.username} (${ws.missedPings} missed pings)`);
          handleDisconnect(ws, wss, prisma);
          return ws.terminate();
        } else {
          console.log(`[WebSocket] User ${ws.username} missed ping ${ws.missedPings}/3`);
        }
      }
      
      ws.isAlive = false;
      try {
        ws.ping();
      } catch (err) {
        console.error('[WebSocket] Error sending ping to', ws.username, ':', err.message);
      }
    });
  }, 30000); // Every 30 seconds

  wss.on('close', () => {
    clearInterval(heartbeatInterval);
    console.log('[WebSocket] WebSocket server closed');
  });

  console.log('[WebSocket] WebSocket server initialized and ready');
  return wss;
};

function broadcastOnlineUsers(wss) {
  const usersList = Array.from(onlineUsers.values()).map(user => ({
    userId: user.userId,
    username: user.username,
    status: user.status
  }));
  
  console.log(`[WebSocket] Broadcasting online users: ${usersList.length} users`);
  
  wss.clients.forEach(client => {
    if (client.readyState === 1 && client.username) {
      safeWSend(client, {
        type: 'online_users_update',
        users: usersList
      });
    }
  });
}

// Safe WebSocket send (won't crash if connection closed)
function safeWSend(ws, message) {
  if (!ws || ws.readyState !== 1) {
    return false;
  }
  
  try {
    ws.send(JSON.stringify(message));
    return true;
  } catch (err) {
    console.error('[WebSocket] ❌ Error sending message:', err.message);
    return false;
  }
}

// Handle incoming messages - WITH ERROR HANDLING
function handleMessage(ws, message, wss, prisma) {
  try {
    const { type, matchId, ...data } = message;

    switch (type) {
      case 'ping':
        safeWSend(ws, { type: 'pong' });
        break;
      case 'join_lobby':
        joinLobby(ws, matchId, wss, prisma);
        break;
      case 'leave_lobby':
        leaveLobby(ws, matchId, wss);
        break;
      case 'player_ready':
        handlePlayerReady(ws, matchId, wss);
        break;
      case 'start_match':
        handleStartMatch(ws, matchId, wss, prisma);
        break;
      case 'join_match':
        joinMatch(ws, matchId, wss, prisma);
        break;
      case 'submit_answer':
        handleAnswer(ws, matchId, data, wss, prisma);
        break;
      case 'get_notifications':
        sendNotifications(ws);
        break;
      case 'mark_notification_read':
        markNotificationRead(ws, data.notificationId);
        break;
      default:
        console.warn(`[WebSocket] ⚠️ Unknown message type: ${type}`);
    }
  } catch (err) {
    console.error('[WebSocket] ❌ Error in handleMessage:', err);
    console.error('[WebSocket] Stack:', err.stack);
    safeWSend(ws, { type: 'error', message: 'Server error processing message' });
  }
}

// Join lobby - FIXED
async function joinLobby(ws, matchId, wss, prisma) {
  try {
    console.log(`[Lobby] User ${ws.username} joining lobby ${matchId}`);
    
    const match = await prisma.match.findUnique({
      where: { id: parseInt(matchId) },
      include: { participants: true }
    });

    if (onlineUsers.has(ws.userId)) {
    const user = onlineUsers.get(ws.userId);
    user.status = 'in-lobby';
    onlineUsers.set(ws.userId, user);
    broadcastOnlineUsers(wss);
  }

    if (!match) {
      console.error(`[Lobby] Match ${matchId} not found`);
      safeWSend(ws, { type: 'error', message: 'Match not found' });
      return;
    }

    if (match.status !== 'WAITING') {
      console.error(`[Lobby] Match ${matchId} has already started`);
      safeWSend(ws, { type: 'error', message: 'Match has already started or finished' });
      return;
    }

    const isParticipant = match.participants.some(p => p.userId === ws.userId);
    
    if (!match.isPublic && !isParticipant) {
      console.error(`[Lobby] User ${ws.username} not invited to private match`);
      safeWSend(ws, { type: 'error', message: 'You are not invited to this private match' });
      return;
    }

    if (match.isPublic && !isParticipant) {
      console.log(`[Lobby] Adding user ${ws.username} to public match`);
      
      if (match.participants.length >= match.maxPlayers) {
        safeWSend(ws, { type: 'error', message: 'Match is full' });
        return;
      }

      await prisma.matchParticipant.create({
        data: {
          matchId: parseInt(matchId),
          userId: ws.userId,
          score: 0
        }
      });
    } else if (!match.isPublic && isParticipant) {
      // Player is joining a private match they were invited to
      console.log(`[Lobby] ✅ User ${ws.username} accepted private match invite`);
      
      // Notify the match creator that someone accepted their invite
      const creator = await prisma.user.findUnique({
        where: { id: match.creatorId }
      });
      
      if (creator && creator.id !== ws.userId) {
        addNotification(creator.id, `${ws.username} has joined your private match "${match.title}"`, 'success');
      }
    }
    
    if (!lobbies.has(matchId)) {
      lobbies.set(matchId, new Set());
      console.log(`[Lobby] Created new lobby ${matchId}`);
    }
    
    lobbies.get(matchId).add(ws);
    ws.currentLobby = matchId;

    const players = Array.from(lobbies.get(matchId)).map(client => ({
      id: client.userId,
      username: client.username,
      ready: client.ready || false,
      avatarUrl: client.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${client.username}`
    }));

    console.log(`[Lobby] ${matchId} now has ${players.length} players`);

    safeWSend(ws, {
      type: 'lobby_state',
      players,
      matchId,
      isPublic: match.isPublic
    });

    broadcastToLobby(matchId, {
      type: 'player_joined',
      player: {
        id: ws.userId,
        username: ws.username,
        ready: false,
        avatarUrl: ws.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${ws.username}`
      }
    }, ws.userId);

    // Send notification to all players in lobby
    const lobbyPlayers = Array.from(lobbies.get(matchId));
    lobbyPlayers.forEach(player => {
      if (player.userId !== ws.userId) {
        addNotification(player.userId, `${ws.username} joined the match!`, 'info');
      }
    });

  } catch (err) {
    console.error('[Lobby] ❌ Error joining lobby:', err);
    safeWSend(ws, { type: 'error', message: 'Failed to join lobby: ' + err.message });
  }
}

// Leave lobby
function leaveLobby(ws, matchId, wss) {
  if (lobbies.has(matchId)) {
    lobbies.get(matchId).delete(ws);
    
    if (lobbies.get(matchId).size === 0) {
      lobbies.delete(matchId);
      console.log(`[Lobby] 🗑️ Lobby ${matchId} deleted`);
    } else {
      // Notify remaining players that someone left
      const remainingPlayers = Array.from(lobbies.get(matchId));
      remainingPlayers.forEach(player => {
        addNotification(player.userId, `${ws.username} has left the lobby`, 'info');
      });
      
      broadcastToLobby(matchId, {
        type: 'player_left',
        playerId: ws.userId,
        username: ws.username
      });
    }
  }
  ws.currentLobby = null;
  ws.ready = false;
}

// Handle player ready
function handlePlayerReady(ws, matchId, wss) {
  ws.ready = !ws.ready;
  
  console.log(`[Lobby] ${ws.ready ? '✅' : '❌'} User ${ws.username} ready: ${ws.ready}`);

  broadcastToLobby(matchId, {
    type: 'player_ready',
    playerId: ws.userId,
    username: ws.username,
    ready: ws.ready
  });

  if (lobbies.has(matchId)) {
    const allPlayers = Array.from(lobbies.get(matchId));
    const allReady = allPlayers.length > 0 && allPlayers.every(p => p.ready);
    
    if (allReady) {
      broadcastToLobby(matchId, { type: 'all_players_ready' });
    }
  }
}

// Start match
async function handleStartMatch(ws, matchId, wss, prisma) {
  try {
    console.log(`[Match] 🎮 Starting match ${matchId}`);

    broadcastToLobby(matchId, {
      type: 'match_starting',
      countdown: 3
    });

    // Send notification to all players
    const lobbyPlayers = Array.from(lobbies.get(matchId));
    lobbyPlayers.forEach(player => {
      addNotification(player.userId, 'Match is starting in 3 seconds!', 'success');
    });

    setTimeout(async () => {
      if (lobbies.has(matchId)) {
        const lobbyPlayers = Array.from(lobbies.get(matchId));
        
        matches.set(matchId, {
          players: new Set(lobbyPlayers),
          currentQuestionIndex: 0,
          questions: [],
          scores: {},
          startTime: Date.now()
        });

        lobbies.delete(matchId);

        lobbyPlayers.forEach(player => {
          player.currentLobby = null;
          player.currentMatch = matchId;
          player.ready = false;
        });

        await startGame(matchId, wss, prisma);
      }
    }, 3000);

  } catch (err) {
    console.error('[Match] ❌ Error starting match:', err);
    safeWSend(ws, { type: 'error', message: 'Failed to start match' });
  }
}

// Join active match - FIXED VERSION
async function joinMatch(ws, matchId, wss, prisma) {
  try {
    console.log(`[Match] 🚪 User ${ws.username} (ID: ${ws.userId}) joining match ${matchId}`);
    
    if (!matches.has(matchId)) {
      console.log(`[Match] ⚠️ Match ${matchId} not in memory, checking database...`);
      
      const match = await prisma.match.findUnique({
        where: { id: parseInt(matchId) },
        include: { participants: true }
      });

      if (!match) {
        safeWSend(ws, { type: 'error', message: 'Match not found' });
        return;
      }

      const isParticipant = match.participants.some(p => p.userId === ws.userId);
      
      if (!isParticipant && !match.isPublic) {
        safeWSend(ws, { type: 'error', message: 'You are not a participant in this match' });
        return;
      }

      if (match.status === 'WAITING') {
        console.log(`[Match] Match ${matchId} is still in WAITING status`);
        safeWSend(ws, { type: 'error', message: 'Match has not started yet. Please wait in the lobby.' });
        return;
      }

      if (match.status === 'COMPLETED') {
        console.log(`[Match] Match ${matchId} is already completed`);
        safeWSend(ws, { type: 'match_ended', message: 'This match has already ended' });
        return;
      }

      console.log(`[Match] ⚠️ Match ${matchId} exists but not in memory (status: ${match.status})`);
      safeWSend(ws, { type: 'error', message: 'Match is not currently active' });
      return;
    }

    const matchState = matches.get(matchId);

    matchState.players.add(ws);
    ws.currentMatch = matchId;

    if (!matchState.scores) {
      matchState.scores = {};
    }

    if (!matchState.scores[ws.userId]) {
      matchState.scores[ws.userId] = {
        userId: ws.userId,
        username: ws.username,
        score: 0,
        correctAnswers: 0
      };
    }

    const scoresArray = Object.values(matchState.scores)
      .sort((a, b) => b.score - a.score)
      .map((s, index) => ({
        rank: index + 1,
        username: s.username,
        score: s.score
      }));
      
      if (onlineUsers.has(ws.userId)) {
        const user = onlineUsers.get(ws.userId);
        user.status = 'in-game';
        onlineUsers.set(ws.userId, user);
        broadcastOnlineUsers(wss);
      }

    safeWSend(ws, {
      type: 'match_joined',
      matchId,
      currentQuestionIndex: matchState.currentQuestionIndex,
      scores: scoresArray
    });

    console.log(`[Match] ✅ User ${ws.username} successfully joined match ${matchId}`);

    if (matchState.currentQuestion) {
      setTimeout(() => {
        safeWSend(ws, {
          type: 'new_question',
          question: matchState.currentQuestion,
          questionNumber: matchState.currentQuestionIndex + 1,
          totalQuestions: matchState.questions.length,
          timeLimit: 20
        });
      }, 100);
    }

    broadcastToMatch(matchId, {
      type: 'player_joined',
      username: ws.username
    }, ws.userId);

  } catch (err) {
    console.error('[Match] ❌ Error joining match:', err);
    console.error('[Match] Stack:', err.stack);
    safeWSend(ws, { type: 'error', message: 'Failed to join match: ' + err.message });
  }
}

// Handle answer submission - FIXED VERSION
async function handleAnswer(ws, matchId, data, wss, prisma) {
  try {
    const { questionId, answer, timestamp } = data;
    const matchState = matches.get(matchId);

    if (!matchState || !matchState.currentQuestion) {
      console.warn(`[Game] ⚠️ No active question for match ${matchId}`);
      return;
    }

    if (!matchState.scores) {
      console.warn(`[Game] ⚠️ Scores object missing, initializing...`);
      matchState.scores = {};
    }

    if (!matchState.scores[ws.userId]) {
      console.warn(`[Game] ⚠️ Score missing for user ${ws.userId}, initializing...`);
      matchState.scores[ws.userId] = {
        userId: ws.userId,
        username: ws.username,
        score: 0,
        correctAnswers: 0
      };
    }

    if (matchState.answeredPlayers && matchState.answeredPlayers.has(ws.userId)) {
      console.log(`[Game] ⚠️ User ${ws.username} already answered this question`);
      return;
    }

    if (!matchState.answeredPlayers) {
      matchState.answeredPlayers = new Set();
    }

    matchState.answeredPlayers.add(ws.userId);

    const question = matchState.currentQuestion;
    const responseTime = Date.now() - matchState.questionStartTime;
    const isCorrect = answer === question.correctAnswer;

    console.log(`[Game] ${isCorrect ? '✅' : '❌'} User ${ws.username} answered:`, {
      answer,
      correct: question.correctAnswer,
      time: `${responseTime}ms`
    });

    let points = 0;
    if (isCorrect) {
      points = Math.max(0, 100 - Math.floor(responseTime / 100));
    }

    matchState.scores[ws.userId].score += points;
    if (isCorrect) {
      matchState.scores[ws.userId].correctAnswers++;
    }

    try {
      const participant = await prisma.matchParticipant.findFirst({
        where: {
          matchId: parseInt(matchId),
          userId: ws.userId
        }
      });

      if (participant) {
        const answerRecord = await prisma.answer.findFirst({
          where: {
            questionId: questionId,
            order: answer
          }
        });

        await prisma.userAnswer.create({
          data: {
            participantId: participant.id,
            questionId: questionId,
            answerId: answerRecord?.id || null,
            timeSpent: Math.floor(responseTime / 1000),
            answeredAt: new Date()
          }
        });
      }
    } catch (err) {
      console.error('[Game] ❌ Error saving answer:', err);
    }

    safeWSend(ws, {
      type: 'answer_result',
      correct: isCorrect,
      points,
      totalScore: matchState.scores[ws.userId].score
    });

    const scoreArray = Object.values(matchState.scores)
      .sort((a, b) => b.score - a.score)
      .map((s, index) => ({
        rank: index + 1,
        username: s.username,
        score: s.score
      }));

    broadcastToMatch(matchId, {
      type: 'score_update',
      scores: scoreArray
    });

    if (matchState.answeredPlayers.size === matchState.players.size) {
      console.log(`[Game] ✅ All ${matchState.players.size} players answered`);
      
      if (matchState.timerInterval) {
        clearInterval(matchState.timerInterval);
      }

      broadcastToMatch(matchId, {
        type: 'all_answered',
        correctAnswer: question.correctAnswer
      });

      setTimeout(() => {
        matchState.currentQuestionIndex++;
        sendNextQuestion(matchId, wss, prisma);
      }, 3000);
    }

  } catch (err) {
    console.error('[Game] ❌ Error in handleAnswer:', err);
    console.error('[Game] Stack:', err.stack);
    safeWSend(ws, { type: 'error', message: 'Failed to submit answer' });
  }
}

// Load questions for match
async function loadQuestionsForMatch(matchId, prisma) {
  try {
    console.log(`[Game] 📚 Loading questions for match ${matchId}`);
    
    const match = await prisma.match.findUnique({
      where: { id: parseInt(matchId) },
      include: {
        category: true,
        questions: {
          include: {
            question: {
              include: {
                answers: {
                  orderBy: { order: 'asc' }
                },
                category: true
              }
            }
          },
          orderBy: { order: 'asc' }
        }
      }
    });

    if (!match) {
      console.error(`[Game] ❌ Match ${matchId} not found`);
      return [];
    }

    console.log(`[Game] ✅ Match found: ${match.title}`);
    console.log(`[Game] 📝 MatchQuestion entries: ${match.questions.length}`);

    if (match.questions && match.questions.length > 0) {
      const formattedQuestions = match.questions.map(mq => {
        const q = mq.question;
        const correctAnswerIndex = q.answers.findIndex(a => a.isCorrect);
        
        return {
          id: q.id,
          text: q.questionText,
          options: q.answers.map(a => a.answerText),
          correctAnswer: correctAnswerIndex,
          category: q.category.name,
          difficulty: q.difficulty,
          explanation: q.explanation,
          points: mq.points,
          order: mq.order
        };
      });

      console.log(`[Game] ✅ Using pre-selected questions: ${formattedQuestions.length}`);
      return formattedQuestions;
    }

    console.log('[Game] ⚠️ No pre-selected questions, using fallback...');
    
    const questions = await prisma.question.findMany({
      where: {
        categoryId: match.categoryId,
        isActive: true
      },
      include: {
        answers: { orderBy: { order: 'asc' } },
        category: true
      },
      take: 20
    });

    const formattedQuestions = questions.map(q => {
      const correctAnswerIndex = q.answers.findIndex(a => a.isCorrect);
      
      return {
        id: q.id,
        text: q.questionText,
        options: q.answers.map(a => a.answerText),
        correctAnswer: correctAnswerIndex,
        category: q.category.name,
        difficulty: q.difficulty,
        explanation: q.explanation
      };
    });

    return formattedQuestions;

  } catch (err) {
    console.error('[Game] ❌ Error loading questions:', err);
    return [];
  }
}

// Start game and load questions
async function startGame(matchId, wss, prisma) {
  try {
    console.log('='.repeat(60));
    console.log(`[Game] 🎮 STARTING GAME FOR MATCH ${matchId}`);
    console.log('='.repeat(60));
    
    const matchState = matches.get(matchId);
    
    if (!matchState) {
      console.error(`[Game] ❌ Match state not found for ${matchId}`);
      return;
    }
    
    await prisma.match.update({
      where: { id: parseInt(matchId) },
      data: {
        status: 'ACTIVE',
        startTime: new Date()
      }
    });
    
    const questions = await loadQuestionsForMatch(matchId, prisma);
    
    if (questions.length === 0) {
      console.error(`[Game] ❌ No questions found for match ${matchId}`);
      broadcastToMatch(matchId, {
        type: 'error',
        message: 'No questions available for this match'
      });
      return;
    }
    
    console.log(`[Game] ✅ Loaded ${questions.length} questions`);
    
    matchState.questions = questions;
    matchState.currentQuestionIndex = 0;

    matchState.scores = {};
    matchState.players.forEach(player => {
      matchState.scores[player.userId] = {
        userId: player.userId,
        username: player.username,
        score: 0,
        correctAnswers: 0
      };
    });

    broadcastToMatch(matchId, {
      type: 'game_started',
      totalQuestions: questions.length
    });
    
    console.log(`[Game] ✅ Broadcasted game_started with ${questions.length} total questions`);
    console.log('='.repeat(60));

    setTimeout(() => {
      sendNextQuestion(matchId, wss, prisma);
    }, 2000);

  } catch (err) {
    console.error('[Game] ❌ CRITICAL ERROR IN startGame:', err);
  }
}

// Send next question
async function sendNextQuestion(matchId, wss, prisma) {
  try {
    const matchState = matches.get(matchId);

    if (!matchState) {
      console.error(`[Game] ❌ Match state not found for ${matchId}`);
      return;
    }

    if (matchState.currentQuestionIndex >= matchState.questions.length) {
      console.log(`[Game] 🏁 All questions answered for match ${matchId}`);
      await endMatch(matchId, wss, prisma);
      return;
    }

    const question = matchState.questions[matchState.currentQuestionIndex];
    matchState.currentQuestion = question;
    matchState.questionStartTime = Date.now();
    matchState.answeredPlayers = new Set();

    console.log(`[Game] 📤 Sending question ${matchState.currentQuestionIndex + 1}/${matchState.questions.length}`);

    broadcastToMatch(matchId, {
      type: 'new_question',
      question: question,
      questionNumber: matchState.currentQuestionIndex + 1,
      totalQuestions: matchState.questions.length,
      timeLimit: 20
    });

    let timeLeft = 20;
    matchState.timerInterval = setInterval(() => {
      timeLeft--;
      
      broadcastToMatch(matchId, {
        type: 'timer_update',
        timeLeft
      });

      if (timeLeft <= 0) {
        clearInterval(matchState.timerInterval);
        
        broadcastToMatch(matchId, {
          type: 'time_up',
          correctAnswer: question.correctAnswer
        });

        setTimeout(() => {
          matchState.currentQuestionIndex++;
          sendNextQuestion(matchId, wss, prisma);
        }, 3000);
      }
    }, 1000);

  } catch (err) {
    console.error('[Game] ❌ Error sending next question:', err);
  }
}

// Save match results
async function saveMatchResults(matchId, finalScores, prisma) {
  try {
    console.log('='.repeat(60));
    console.log(`[Game] 💾 SAVING MATCH RESULTS FOR MATCH ${matchId}`);
    console.log('='.repeat(60));

    await prisma.match.update({
      where: { id: parseInt(matchId) },
      data: {
        status: 'COMPLETED',
        endTime: new Date()
      }
    });

    const allParticipants = await prisma.matchParticipant.findMany({
      where: { matchId: parseInt(matchId) },
      include: {
        user: {
          select: { id: true, username: true }
        }
      }
    });

    for (const scoreData of finalScores) {
      const participant = allParticipants.find(p => p.user.username === scoreData.username);

      if (!participant) {
        console.error(`[Game] ❌ Participant not found for username: ${scoreData.username}`);
        continue;
      }

      await prisma.matchParticipant.update({
        where: { id: participant.id },
        data: {
          score: scoreData.score || 0,
          finishedAt: new Date()
        }
      });

      console.log(`[Game] ✅ Updated ${scoreData.username}: ${scoreData.score} points`);
    }

    console.log('='.repeat(60));
    return true;

  } catch (err) {
    console.error('[Game] ❌ CRITICAL ERROR IN saveMatchResults:', err);
    throw err;
  }
}

// End match
async function endMatch(matchId, wss, prisma) {
  const matchState = matches.get(matchId);
  
  if (!matchState) {
    console.error(`[Game] ❌ Cannot end match - match state not found for ID: ${matchId}`);
    return;
  }

  console.log('='.repeat(60));
  console.log(`[Game] 🏁 ENDING MATCH ${matchId}`);
  console.log('='.repeat(60));

  const finalScores = Object.values(matchState.scores)
    .sort((a, b) => b.score - a.score)
    .map((s, index) => ({
      rank: index + 1,
      username: s.username,
      score: s.score,
      correctAnswers: s.correctAnswers
    }));

  try {
    await saveMatchResults(matchId, finalScores, prisma);
    console.log('[Game] ✅ Results saved successfully to database');
  } catch (err) {
    console.error('[Game] ❌ CRITICAL ERROR: Failed to save results to database');
    console.error('[Game] Error:', err.message);
  }

  await new Promise(resolve => setTimeout(resolve, 500));

  broadcastToMatch(matchId, {
    type: 'match_ended',
    finalScores,
    winner: finalScores[0]
  });

  // Send notifications to all players
  const matchPlayers = Array.from(matchState.players);
  matchPlayers.forEach(player => {
    const playerRank = finalScores.findIndex(s => s.username === player.username) + 1;
    addNotification(player.userId, `Match ended! You finished in ${playerRank}${playerRank === 1 ? 'st' : playerRank === 2 ? 'nd' : playerRank === 3 ? 'rd' : 'th'} place!`, 'success');
  });

   await prisma.match.update({
    where: { id: parseInt(matchId) },
    data: {
      status: 'COMPLETED',
      endTime: new Date() 
    }
  });
  
  console.log('[Game] ✅ Final results broadcast complete');

  setTimeout(() => {
    console.log(`[Game] 🧹 Cleaning up match state for match ${matchId}`);
    matches.delete(matchId);
    console.log('[Game] ✅ Match state cleaned up');
  }, 10000);

  console.log('='.repeat(60));
  console.log(`[Game] ✅ MATCH ${matchId} ENDED SUCCESSFULLY`);
  console.log('='.repeat(60));

  if (matchState && matchState.players) {
    matchState.players.forEach(player => {
      if (onlineUsers.has(player.userId)) {
        const user = onlineUsers.get(player.userId);
        user.status = 'online';
        onlineUsers.set(player.userId, user);
      }
    });
  }
  
  broadcastOnlineUsers(wss);
}


// Handle disconnect
function handleDisconnect(ws, wss, prisma) {
  console.log(`[WebSocket] 🔌 User ${ws.username} disconnected`);

  userConnections.delete(ws.userId);
  onlineUsers.delete(ws.userId);
  broadcastOnlineUsers(wss);

  if (ws.currentLobby) {
    leaveLobby(ws, ws.currentLobby, wss);
  }

  if (ws.currentMatch) {
    const matchState = matches.get(ws.currentMatch);
    if (matchState) {
      matchState.players.delete(ws);
      
      // Notify remaining players that someone disconnected
      const remainingPlayers = Array.from(matchState.players);
      remainingPlayers.forEach(player => {
        addNotification(player.userId, `${ws.username} has disconnected from the match`, 'warning');
      });
      
      broadcastToMatch(ws.currentMatch, {
        type: 'player_disconnected',
        playerId: ws.userId,
        username: ws.username
      });
    }
  }
}

// Broadcast to lobby
function broadcastToLobby(matchId, message, excludeUserId = null) {
  if (lobbies.has(matchId)) {
    lobbies.get(matchId).forEach(client => {
      if (client.userId !== excludeUserId) {
        safeWSend(client, message);
      }
    });
  }
}

// Broadcast to match
function broadcastToMatch(matchId, message, excludeUserId = null) {
  const matchState = matches.get(matchId);
  if (matchState && matchState.players) {
    matchState.players.forEach(client => {
      if (client.userId !== excludeUserId) {
        safeWSend(client, message);
      }
    });
  }
}

// Send notifications to user
function sendNotifications(ws) {
  const userNotifications = notifications.get(ws.userId) || [];
  console.log(`[Notification] Sending ${userNotifications.length} notifications to user ${ws.userId}`);
  console.log('[Notification] Notifications:', userNotifications);
  
  // Add a test notification if none exist
  if (userNotifications.length === 0) {
    console.log(`[Notification] Adding test notification for user ${ws.userId}`);
    addNotification(ws.userId, 'Test notification - notifications are working!', 'success');
    const updatedNotifications = notifications.get(ws.userId) || [];
    safeWSend(ws, {
      type: 'notifications',
      notifications: updatedNotifications
    });
  } else {
    safeWSend(ws, {
      type: 'notifications',
      notifications: userNotifications
    });
  }
}

// Mark notification as read
function markNotificationRead(ws, notificationId) {
  const userNotifications = notifications.get(ws.userId) || [];
  const notification = userNotifications.find(n => n.id === notificationId);
  if (notification) {
    notification.read = true;
  }
}

// Add notification for user
export function addNotification(userId, message, type = 'info') {
  const notification = {
    id: Date.now() + Math.random(),
    message,
    type,
    timestamp: new Date().toISOString(),
    read: false
  };
  
  if (!notifications.has(userId)) {
    notifications.set(userId, []);
  }
  
  const userNotifications = notifications.get(userId);
  userNotifications.push(notification);
  
  // Keep only last 50 notifications
  if (userNotifications.length > 50) {
    userNotifications.splice(0, userNotifications.length - 50);
  }
  
  // Send to user if connected
  const ws = userConnections.get(userId);
  if (ws && ws.readyState === 1) {
    console.log(`[Notification] Sending new notification to connected user ${userId}`);
    safeWSend(ws, {
      type: 'new_notification',
      notification
    });
  } else {
    console.log(`[Notification] User ${userId} not connected, notification stored for later`);
  }
  
  console.log(`[Notification] Added for user ${userId}: ${message}`);
  console.log(`[Notification] Total notifications for user ${userId}: ${userNotifications.length}`);
}
export { onlineUsers, broadcastOnlineUsers };
