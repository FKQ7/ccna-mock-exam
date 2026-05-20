import React from 'react';
import { CheckCircle, XCircle, ChevronRight, ThumbsUp, ThumbsDown } from 'lucide-react';
import { isImageOnlyQuestion } from '../utils/questionHelpers';
import '../index.css';

const Question = ({
  question,
  selectedAnswers,
  selfGradeAnswer,
  onSelect,
  onSelfGrade,
  isChecked,
  onCheck,
  onNext,
  isLastQuestion,
}) => {
  if (!question) return <div>Loading...</div>;

  const imageOnly = isImageOnlyQuestion(question);
  const hasAnswered = imageOnly
    ? typeof selfGradeAnswer === 'boolean'
    : selectedAnswers.length > 0;

  return (
    <div className="question-content">
      <p className="question-text">
        {question.text}
      </p>
      
      {question.images && question.images.length > 0 && (
        <div className="question-images">
          {question.images.map((img, i) => (
            <img key={i} src={`/${img}`} alt={`Question ${question.id} figure`} />
          ))}
        </div>
      )}

      {imageOnly ? (
        <div className="self-grade-container">
          <p className="self-grade-prompt">
            This question has no answer choices. After completing the match in the image, mark whether you got it right or wrong.
          </p>
          <div className="self-grade-buttons">
            <button
              type="button"
              className={`self-grade-btn correct-grade${selfGradeAnswer === true ? ' selected' : ''}${isChecked && selfGradeAnswer === true ? ' confirmed' : ''}`}
              onClick={() => onSelfGrade(true)}
              disabled={isChecked}
            >
              <ThumbsUp size={20} />
              Right
            </button>
            <button
              type="button"
              className={`self-grade-btn incorrect-grade${selfGradeAnswer === false ? ' selected' : ''}${isChecked && selfGradeAnswer === false ? ' confirmed' : ''}`}
              onClick={() => onSelfGrade(false)}
              disabled={isChecked}
            >
              <ThumbsDown size={20} />
              Wrong
            </button>
          </div>
          {isChecked && (
            <p className={`self-grade-result ${selfGradeAnswer ? 'result-correct' : 'result-incorrect'}`}>
              You marked this as {selfGradeAnswer ? 'Right' : 'Wrong'}.
            </p>
          )}
        </div>
      ) : (
        <div className="options-list">
          {question.options.map((opt, idx) => {
            const isSelected = selectedAnswers.includes(idx);
            let optionClass = "option-item";
            
            if (isChecked) {
              if (opt.is_correct) optionClass += " correct-option";
              else if (isSelected) optionClass += " incorrect-option";
            } else if (isSelected) {
              optionClass += " selected-option";
            }

            return (
              <label key={idx} className={optionClass}>
                <input 
                  type="checkbox" 
                  checked={isSelected}
                  onChange={() => onSelect(idx)}
                  disabled={isChecked}
                />
                <span className="option-text">{opt.text}</span>
                {isChecked && opt.is_correct && <CheckCircle className="result-icon correct" size={20} />}
                {isChecked && !opt.is_correct && isSelected && <XCircle className="result-icon incorrect" size={20} />}
              </label>
            );
          })}
        </div>
      )}

      <div className="check-action-container">
        {!isChecked ? (
          <button 
            className="check-btn" 
            onClick={onCheck}
            disabled={!hasAnswered}
          >
            Check Answer
          </button>
        ) : (
          !isLastQuestion && (
            <button 
              className="check-btn next-btn" 
              onClick={onNext}
            >
              Next Question <ChevronRight size={18} />
            </button>
          )
        )}
      </div>

      {isChecked && question.explanation && (
        <div className="explanation-box">
          <h4>Explanation:</h4>
          <p>{question.explanation}</p>
        </div>
      )}
    </div>
  );
};

export default Question;
