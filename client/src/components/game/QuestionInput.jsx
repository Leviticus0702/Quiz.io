import React, { useState } from 'react'
import { TbNumber1Small, TbNumber2Small, TbNumber3Small, TbNumber4Small } from 'react-icons/tb'
import styles from './QuestionInput.module.scss'

const QuestionInput = ({
  answers = [],                    // Just the answer options
  selectedAnswer,                  // Which answer is selected
  hasAnswered,                     // Whether user has answered
  showResult,                      // Whether to show correct/incorrect
  correctAnswer,                   // Index of correct answer
  answerResult,                    // { correct, points, totalScore }
  onAnswerSelect,                  // Callback for answer selection
}) => {
  // Use props instead of local state
  const displayAnswers = answers.length > 0 ? answers : [
    "Answer 1",
    "Answer 2", 
    "Answer 3",
    "Answer 4"
  ];

  const handleAnswerClick = (index) => {
    if (hasAnswered || !onAnswerSelect) return;
    onAnswerSelect(index);
  };

  const getAnswerClassName = (index) => {
    let className = styles.answerOption;
    
    // Add selected state
    if (selectedAnswer === index) {
      className += ` ${styles.selected}`;
    }
    
    // Add result states when showing results
    if (showResult) {
      if (correctAnswer === index) {
        className += ` ${styles.correct}`;
      } else if (selectedAnswer === index && correctAnswer !== index) {
        className += ` ${styles.incorrect}`;
      }
    }
    
    // Disable clicking when answered
    if (hasAnswered) {
      className += ` ${styles.disabled}`;
    }
    
    return className;
  };

  return (
    <div className={styles.questionInputContainer}>
      {displayAnswers.map((answer, index) => (
        <div 
          key={index} 
          className={getAnswerClassName(index)}
          onClick={() => handleAnswerClick(index)}
        >
          <div className={styles.answerIcon}>{index + 1}</div>
          <span>{answer}</span>
        </div>
      ))}
    </div>
  )
}

export default QuestionInput
