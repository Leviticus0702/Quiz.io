import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useWebSocket } from '../../hooks/useWebSocket';
import GameProgress from './GameProgress';
import LeaderboardShort from './LeaderboardShort';
import Timer from './Timer';
import styles from './GameScreen.module.scss';

const GameScreen = () => {
  const  { matchId } = useParams();
  const navigate = useNavigate();
  // const matchId = searchParams.get('matchId') || 'default-match';
  
  const [question, setQuestion] = useState(null);
  const [timeLeft, setTimeLeft] = useState(20);
  const [scores, setScores] = useState([]);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [answerResult, setAnswerResult] = useState(null);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [matchEnded, setMatchEnded] = useState(false);
  const [correctAnswer, setCorrectAnswer] = useState(null);

  const { isConnected, lastMessage, sendMessage } = useWebSocket(matchId, 'match');

  // Handle incoming WebSocket messages
  useEffect(() => {
    if (!lastMessage) return;

    console.log('Game received message:', lastMessage.type);

    switch (lastMessage.type) {
      case 'match_joined':
        console.log('Successfully joined match');
        break;

      case 'game_started':
        console.log('Game started with', lastMessage.totalQuestions, 'questions');
        setGameStarted(true);
        setTotalQuestions(lastMessage.totalQuestions);
        break;

      case 'new_question':
        console.log('New question:', lastMessage.questionNumber, 'of', lastMessage.totalQuestions);
        setQuestion(lastMessage.question);
        setQuestionNumber(lastMessage.questionNumber);
        setTotalQuestions(lastMessage.totalQuestions);
        setTimeLeft(lastMessage.timeLimit || 20);
        setSelectedAnswer(null);
        setHasAnswered(false);
        setShowResult(false);
        setAnswerResult(null);
        setCorrectAnswer(null);
        break;

      case 'timer_update':
        setTimeLeft(lastMessage.timeLeft);
        break;

      case 'score_update':
        console.log('Scores updated');
        setScores(lastMessage.scores);
        break;

      case 'answer_result':
        console.log('Answer result:', lastMessage.correct ? 'Correct!' : 'Incorrect');
        setAnswerResult({
          correct: lastMessage.correct,
          points: lastMessage.points,
          totalScore: lastMessage.totalScore
        });
        setShowResult(true);
        break;

      case 'time_up':
        console.log('Time is up! Correct answer:', lastMessage.correctAnswer);
        setCorrectAnswer(lastMessage.correctAnswer);
        setShowResult(true);
        break;

      case 'all_answered':
        console.log('All players answered. Correct answer:', lastMessage.correctAnswer);
        setCorrectAnswer(lastMessage.correctAnswer);
        break;

      case 'match_ended':
        console.log('Match ended. Winner:', lastMessage.winner?.username);
        setMatchEnded(true);
        setScores(lastMessage.finalScores);
        
        // Navigate to results after showing final scores
        setTimeout(() => {
          navigate(`/results?matchId=${matchId}`);
        }, 5000);
        break;

      case 'player_disconnected':
        console.log('Player disconnected:', lastMessage.username);
        break;

      case 'error':
        console.error('WebSocket error:', lastMessage.message);
        alert('Error: ' + lastMessage.message);
        break;

      default:
        console.log('Unknown message type:', lastMessage.type);
    }
  }, [lastMessage, matchId, navigate]);

  // Handle answer selection
  const handleAnswerSelect = (answerIndex) => {
    if (hasAnswered || !isConnected || !question) return;
    
    console.log('Submitting answer:', answerIndex);
    
    setSelectedAnswer(answerIndex);
    setHasAnswered(true);

    sendMessage({
      type: 'submit_answer',
      matchId: matchId,
      questionId: question.id,
      answer: answerIndex,
      timestamp: Date.now()
    });
  };

  // Get answer button class based on state
  const getAnswerClass = (index) => {
    let className = styles.answerOption;
    
    // Color coding
    if (index === 0) className += ' ' + styles.yellow;
    if (index === 1) className += ' ' + styles.blue;
    if (index === 2) className += ' ' + styles.red;
    if (index === 3) className += ' ' + styles.green;
    
    // Selected answer
    if (selectedAnswer === index) {
      className += ' ' + styles.selected;
    }
    
    // Show correct/incorrect after answering
    if (showResult && correctAnswer !== null) {
      if (index === correctAnswer) {
        className += ' ' + styles.correct;
      } else if (selectedAnswer === index) {
        className += ' ' + styles.incorrect;
      }
    }
    
    // Disabled state
    if (hasAnswered) {
      className += ' ' + styles.disabled;
    }
    
    return className;
  };

  // Waiting for game to start
  if (!gameStarted || !question) {
    return (
      <div className={styles.loadingScreen}>
        <div className={styles.loadingContent}>
          <div className={styles.spinner}></div>
          <h2>Waiting for game to start...</h2>
          <p>Get ready!</p>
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
            <h2>Final Scores</h2>
            <LeaderboardShort data={scores} title="" />
          </div>
          <p>Redirecting to results...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.gameScreen}>
      {/* Connection indicator */}
      <div className={`${styles.connectionIndicator} ${isConnected ? styles.connected : ''}`}>
        {isConnected ? '●' : '○'}
      </div>

      {/* Top bar with timer */}
      <div className={styles.topBar}>
        <Timer current={timeLeft} total={20} />
      </div>

      {/* Main game container */}
      <div className={styles.gameContainer}>
        {/* Left side - Question and answers */}
        <div className={styles.questionSection}>
          {/* Question info */}
          <div className={styles.questionInfo}>
            <span className={styles.questionNumber}>
              Question {questionNumber} of {totalQuestions}
            </span>
            <span className={styles.category}>{question.category}</span>
            <span className={styles.difficulty}>
              {'★'.repeat(question.difficulty)}
            </span>
          </div>

          {/* Question text */}
          <div className={styles.questionText}>
            <h2>{question.text}</h2>
          </div>

          {/* Answer options */}
          <div className={styles.answersGrid}>
            {question.options.map((option, index) => (
              <button
                key={index}
                className={getAnswerClass(index)}
                onClick={() => handleAnswerSelect(index)}
                disabled={hasAnswered}
              >
                <span className={styles.answerNumber}>{index + 1}</span>
                <span className={styles.answerText}>{option}</span>
              </button>
            ))}
          </div>

          {/* Result feedback */}
          {showResult && answerResult && (
            <div className={`${styles.resultFeedback} ${answerResult.correct ? styles.correct : styles.incorrect}`}>
              <div className={styles.resultIcon}>
                {answerResult.correct ? '✓' : '✗'}
              </div>
              <div className={styles.resultText}>
                <h3>{answerResult.correct ? 'Correct!' : 'Incorrect'}</h3>
                <p>+{answerResult.points} points</p>
                <p>Total: {answerResult.totalScore}</p>
              </div>
            </div>
          )}
        </div>

        {/* Right sidebar - Progress and leaderboard */}
        <div className={styles.sidebar}>
          <div className={styles.progressSection}>
            <GameProgress 
              progress={(timeLeft / 20) * 100}
              centerText={timeLeft + 's'}
              label="Time Remaining"
            />
          </div>
          
          <div className={styles.leaderboardSection}>
            <LeaderboardShort 
              data={scores} 
              title="Current Scores"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameScreen;