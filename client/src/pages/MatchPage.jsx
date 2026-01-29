import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import useWebSocket from '../hooks/useWebSocket'
import styles from './MatchPage.module.scss'
import UserScore from '../components/game/UserScore'
import GameProgress from '../components/game/GameProgress'
import LeaderboardShort from '../components/game/LeaderboardShort'
import Timer from '../components/game/Timer'
import QuestionInput from '../components/game/QuestionInput'
import Loader from '../components/icons/Loader'
import { FaCheck, FaCircle, FaExclamation, FaRegCircle } from 'react-icons/fa6'
import Difficulty from '../components/icons/Difficulty';

const MatchPage = () => {
  const { id: matchId } = useParams();
  const navigate = useNavigate();
  
  // GameScreen state
  const [question, setQuestion] = useState(null);
  const [shuffledAnswers, setShuffledAnswers] = useState([]);
  const [answerMapping, setAnswerMapping] = useState([]);
  const [timeLeft, setTimeLeft] = useState(20);
  const [scores, setScores] = useState([]);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [answerResult, setAnswerResult] = useState(null);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(20); // Default to 20
  const [gameStarted, setGameStarted] = useState(false);
  const [matchEnded, setMatchEnded] = useState(false);
  const [correctAnswer, setCorrectAnswer] = useState(null);
  const [currentUserScore, setCurrentUserScore] = useState(0);
  const [currentUsername, setCurrentUsername] = useState('');

  const { isConnected, sendMessage, addMessageHandler } = useWebSocket(matchId, 'match');

  // Fisher-Yates shuffle algorithm
  const shuffleArray = (array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  // Get current user's username from token on mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setCurrentUsername(payload.username);
        console.log('[MatchPage] Current user:', payload.username);
      } catch (err) {
        console.error('[MatchPage] Error parsing token:', err);
      }
    }
  }, []);

  // Handle incoming WebSocket messages
  useEffect(() => {
    const cleanup = addMessageHandler((message) => {
      console.log('[MatchPage] Received message:', message.type, message);

      switch (message.type) {
        case 'match_joined':
          console.log('[MatchPage] Successfully joined match');
          if (message.scores && Array.isArray(message.scores)) {
            const formattedScores = message.scores.map((scoreData, index) => ({
              rank: scoreData.rank || index + 1,
              username: scoreData.username,
              score: scoreData.score || 0
            }));
            setScores(formattedScores);
          }
          break;
        
        case 'connected':
          console.log('[MatchPage] WebSocket connected, joining match...');
          sendMessage({
            type: 'join_match',
            matchId: matchId
          });
          break;
      
        case 'game_started':
          console.log('[MatchPage] 🎮 Game started with', message.totalQuestions, 'questions');
          setGameStarted(true);
          setTotalQuestions(message.totalQuestions || 20); // Use server value or default to 20
          setMatchEnded(false);
          setQuestionNumber(0); // Reset to 0, will be set when first question arrives
          console.log('[MatchPage] ✓ Total questions set to:', message.totalQuestions);
          break;

        case 'new_question':
          { console.log('[MatchPage] 📝 New question received:', message.questionNumber, 'of', message.totalQuestions);
          setGameStarted(true);
          
          // Update total questions if provided
          if (message.totalQuestions) {
            setTotalQuestions(message.totalQuestions);
            console.log('[MatchPage] ✓ Updated total questions to:', message.totalQuestions);
          }
          
          // Shuffle answers and create mapping
          const originalAnswers = message.question.options || message.question.answers || [];
          const originalCorrectAnswer = message.question.correctAnswer;
          
          // Create array of indices
          const indices = originalAnswers.map((_, idx) => idx);
          const shuffledIndices = shuffleArray(indices);
          
          // Create shuffled answers array
          const shuffled = shuffledIndices.map(idx => originalAnswers[idx]);
          
          // Find new position of correct answer
          const newCorrectPosition = shuffledIndices.indexOf(originalCorrectAnswer);
          
          console.log('[MatchPage] Original correct answer index:', originalCorrectAnswer);
          console.log('[MatchPage] New correct answer index:', newCorrectPosition);
          console.log('[MatchPage] Shuffled indices:', shuffledIndices);
          
          setQuestion(message.question);
          setShuffledAnswers(shuffled);
          setAnswerMapping(shuffledIndices);
          setQuestionNumber(message.questionNumber);
          setTimeLeft(message.timeLimit || 20);
          setSelectedAnswer(null);
          setHasAnswered(false);
          setShowResult(false);
          setAnswerResult(null);
          setCorrectAnswer(newCorrectPosition);
          setMatchEnded(false);
          
          console.log('[MatchPage] ✓ Question state updated:', {
            questionNumber: message.questionNumber,
            totalQuestions: message.totalQuestions,
            category: message.question.category
          });
          break; }

        case 'timer_update':
          setTimeLeft(message.timeLeft);
          break;

        case 'score_update':
          { console.log('[MatchPage] 📊 Scores updated:', message.scores);
          const formattedScores = message.scores.map((scoreData, index) => ({
            rank: scoreData.rank || index + 1,
            username: scoreData.username,
            score: scoreData.score || 0
          }));
          setScores(formattedScores);
          
          if (currentUsername) {
            const userScoreData = formattedScores.find(s => s.username === currentUsername);
            if (userScoreData) {
              setCurrentUserScore(userScoreData.score);
              console.log('[MatchPage] ✓ Updated user score:', userScoreData.score);
            }
          }
          break; }

        case 'answer_result':
          console.log('[MatchPage] ✅ Answer result:', message.correct ? 'Correct!' : 'Incorrect');
          console.log('[MatchPage] Points earned:', message.points);
          console.log('[MatchPage] Total score:', message.totalScore);
          
          setAnswerResult({
            correct: message.correct,
            points: message.points,
            totalScore: message.totalScore
          });
          setShowResult(true);
          setCurrentUserScore(message.totalScore);
          break;

        case 'time_up':
          { console.log('[MatchPage] ⏰ Time is up! Correct answer:', message.correctAnswer);
          const shuffledCorrectAnswer = answerMapping.indexOf(message.correctAnswer);
          setCorrectAnswer(shuffledCorrectAnswer);
          setShowResult(true);
          break; }

        case 'all_answered':
          { console.log('[MatchPage] ✓ All players answered. Correct answer:', message.correctAnswer);
          const shuffledCorrect = answerMapping.indexOf(message.correctAnswer);
          setCorrectAnswer(shuffledCorrect);
          break; }

        case 'match_ended':
          console.log('[MatchPage] 🏁 Match ended. Winner:', message.winner?.username);
          setMatchEnded(true);
          setScores(message.finalScores);
          
          setTimeout(() => {
            navigate(`/results?matchId=${matchId}`);
          }, 5000);
          break;

        case 'player_disconnected':
          console.log('[MatchPage] 👋 Player disconnected:', message.username);
          break;

        case 'error':
          console.error('[MatchPage] ❌ WebSocket error:', message.message);
          alert('Error: ' + message.message);
          break;

        default:
          console.log('[MatchPage] ⚠️  Unknown message type:', message.type);
      }
    });

    return cleanup;
  }, [addMessageHandler, matchId, navigate, sendMessage, currentUsername, answerMapping]);

  // Handle answer selection
  const handleAnswerSelect = (shuffledIndex) => {
    if (hasAnswered || !isConnected || !question) {
      console.log('[MatchPage] ⚠️  Cannot submit answer:', {
        hasAnswered,
        isConnected,
        hasQuestion: !!question
      });
      return;
    }
    
    // Map shuffled index back to original index
    const originalIndex = answerMapping[shuffledIndex];
    
    console.log('[MatchPage] 📤 Submitting answer...');
    console.log('[MatchPage] Shuffled index:', shuffledIndex);
    console.log('[MatchPage] Original index:', originalIndex);
    
    setSelectedAnswer(shuffledIndex);
    setHasAnswered(true);

    const answerMessage = {
      type: 'submit_answer',
      matchId: matchId,
      questionId: question.id,
      answer: originalIndex,
      timestamp: Date.now()
    };
    
    console.log('[MatchPage] Sending answer message:', answerMessage);
    sendMessage(answerMessage);
  };

  // Get current user score
  const getCurrentUserScore = () => {
    return currentUserScore;
  };

  // Get user rank from scores array
  const getCurrentUserRank = () => {
    if (!scores || scores.length === 0 || !currentUsername) return 1;
    
    const userScore = scores.find(s => s.username === currentUsername);
    return userScore ? userScore.rank : scores.length;
  };

  // Waiting for game to start or loading question
  if (!question && !matchEnded) {
    return (
      <div className={styles.loadingScreen}>
        <div className={styles.loadingContent}>
          <Loader className={styles.spinner} />
          <h2>Waiting for game to start...</h2>
          <p>Get ready!</p>
          {isConnected ? (
            <p className={styles.connected}><FaCheck /> Connected</p>
          ) : (
            <p className={styles.disconnected}><FaExclamation /> Connecting...</p>
          )}
        </div>
      </div>
    );
  }

  // Match ended
  if (matchEnded) {
    return (
      <div className={styles.endScreen}>
        <div className={styles.endContent}>
          <h1>Match Completed!</h1>
          <div className={styles.finalScores}>
            <LeaderboardShort data={scores} title="Final Scores" />
          </div>
          <p>Redirecting to results...</p>
        </div>
      </div>
    );
  }

  // Calculate progress percentage
  const progressPercentage = totalQuestions > 0 
    ? (questionNumber / totalQuestions) * 100 
    : 0;

  console.log('[MatchPage] 📊 Progress:', {
    questionNumber,
    totalQuestions,
    percentage: progressPercentage.toFixed(1)
  });

  return (
    <div className={styles.matchPageContainer}>
      {/* Connection indicator */}
      <div className={`${styles.connectionIndicator} ${isConnected ? styles.connected : ''}`}>
        {isConnected ? <FaCircle /> : <FaRegCircle />}
      </div>

      <div className={styles.matchHeader}>
        <UserScore 
          className={styles.userScore}
          score={getCurrentUserScore()}
          rank={getCurrentUserRank()}
        />
        <h1 className={styles.gameTitle}>
          {question?.category || 'Game Title'}
        </h1>
        <GameProgress 
          className={styles.gameProgress} 
          label="Game Progress" 
          progress={progressPercentage}
        />
      </div>

      <div className={styles.matchBodyContainer}>
        <div className={styles.questionContainer}>
          <div className={styles.questionHeader}>
            <Timer 
              current={timeLeft} 
              total={20}
            />
            <h1 className={styles.question}>
              {question?.text || question?.questionText || 'Question Goes here?'}
            </h1>
            <div className={styles.questionInfo}>
              <span className={styles.questionNumber}>
                Question {questionNumber} of {totalQuestions}
              </span>
              <span className={styles.difficulty}>
                <Difficulty level={question?.difficulty || 1} />
              </span>
            </div>
          </div>
          <div className={styles.questionBody}>
            <QuestionInput 
              answers={shuffledAnswers}
              selectedAnswer={selectedAnswer}
              hasAnswered={hasAnswered}
              showResult={showResult}
              correctAnswer={correctAnswer}
              answerResult={answerResult}
              onAnswerSelect={handleAnswerSelect}
            />
          </div>
        </div>
        <div className={styles.leaderboardContainer}>
          <LeaderboardShort 
            data={scores}
            title="Current Scores"
          />
        </div>
      </div>
    </div>
  )
}

export default MatchPage