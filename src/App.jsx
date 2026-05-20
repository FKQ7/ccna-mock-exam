import { useState, useEffect } from 'react';
import questionsData from './questions.json';
import Question from './components/Question';
import {
  PASS_THRESHOLD,
  isQuestionCorrect,
  hasAnsweredQuestion,
  getScorePercent,
  hasPassedExam,
} from './utils/questionHelpers';
import { Menu, User, ChevronLeft, ChevronRight, Settings, RefreshCw, Moon, Sun } from 'lucide-react';
import './index.css';

function App() {
  const [examStarted, setExamStarted] = useState(false);
  const [viewingSummary, setViewingSummary] = useState(false);
  const [examQuestions, setExamQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [checkedQuestions, setCheckedQuestions] = useState({});
  
  // Setup state
  const [startRange, setStartRange] = useState(1);
  const [endRange, setEndRange] = useState(questionsData.length);
  const [questionCount, setQuestionCount] = useState('');
  
  // Dark mode
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [darkMode]);

  const startExam = () => {
    let s = parseInt(startRange);
    let e = parseInt(endRange);
    
    if (isNaN(s) || s < 1) s = 1;
    if (isNaN(e) || e > questionsData.length) e = questionsData.length;
    if (s > e) {
      const temp = s;
      s = e;
      e = temp;
    }

    const filtered = questionsData.filter(q => q.id >= s && q.id <= e);
    const shuffled = [...filtered].sort(() => Math.random() - 0.5);
    
    let count = parseInt(questionCount);
    let finalQuestions = shuffled;
    
    if (!isNaN(count) && count > 0 && count < shuffled.length) {
      finalQuestions = shuffled.slice(0, count);
    }
    
    setExamQuestions(finalQuestions);
    setCurrentIndex(0);
    setAnswers({});
    setCheckedQuestions({});
    setExamStarted(true);
    setViewingSummary(false);
  };

  const finishExam = () => {
    setViewingSummary(true);
  };

  const restartApp = () => {
    setExamStarted(false);
    setViewingSummary(false);
  };

  const currentQuestion = examQuestions[currentIndex];

  const handleNext = () => {
    if (currentIndex < examQuestions.length - 1) setCurrentIndex(currentIndex + 1);
  };

  const handlePrev = () => {
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
  };

  const handleSelectAnswer = (questionId, optionIndex) => {
    if (checkedQuestions[questionId]) return;

    const currentAnswers = answers[questionId] || [];
    let newAnswers;
    if (currentAnswers.includes(optionIndex)) {
      newAnswers = currentAnswers.filter(idx => idx !== optionIndex);
    } else {
      newAnswers = [...currentAnswers, optionIndex];
    }
    setAnswers({ ...answers, [questionId]: newAnswers });
  };

  const handleSelfGrade = (questionId, isCorrect) => {
    if (checkedQuestions[questionId]) return;
    setAnswers({ ...answers, [questionId]: isCorrect });
  };

  const checkAnswer = (questionId) => {
    setCheckedQuestions({ ...checkedQuestions, [questionId]: true });
  };

  const calculateScore = () =>
    examQuestions.filter((q) =>
      isQuestionCorrect(q, answers, checkedQuestions[q.id])
    ).length;

  const getWrongQuestions = () =>
    examQuestions.filter(
      (q) => !isQuestionCorrect(q, answers, checkedQuestions[q.id])
    );

  const finalScore = calculateScore();
  const scorePercent = getScorePercent(finalScore, examQuestions.length);
  const passed = hasPassedExam(finalScore, examQuestions.length);

  const checkedCount = Object.keys(checkedQuestions).length;
  const maxPossible = (endRange - startRange) + 1;

  return (
    <div className="app-container">
      <header className="header">
        <div className="header-left">
          <Menu className="icon" />
          <h1>Cisco Networking Academy Mock</h1>
        </div>
        <div className="header-right">
          <button className="theme-toggle" onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <span>CCNA Final Exam</span>
          <User className="icon" />
        </div>
      </header>
      
      {!examStarted ? (
        <div className="setup-container">
          <div className="setup-card">
            <h2><Settings className="inline-icon"/> Exam Setup</h2>
            <p>Select the range of questions you want to practice. The questions will be randomized.</p>
            
            <div className="form-group">
              <label>Start Question ID (1 - {questionsData.length})</label>
              <input 
                type="number" 
                value={startRange} 
                onChange={(e) => setStartRange(e.target.value)} 
                min={1} 
                max={questionsData.length} 
              />
            </div>
            
            <div className="form-group">
              <label>End Question ID (1 - {questionsData.length})</label>
              <input 
                type="number" 
                value={endRange} 
                onChange={(e) => setEndRange(e.target.value)} 
                min={1} 
                max={questionsData.length} 
              />
            </div>

            <div className="form-group">
              <label>Number of Questions (Optional, default is {maxPossible > 0 ? maxPossible : 'all'} in range)</label>
              <input 
                type="number" 
                value={questionCount} 
                onChange={(e) => setQuestionCount(e.target.value)} 
                min={1} 
                placeholder="Leave blank for all questions in range"
              />
            </div>

            <button className="start-btn" onClick={startExam}>
              <RefreshCw className="inline-icon"/> Start Randomized Exam
            </button>
          </div>
        </div>
      ) : viewingSummary ? (
        <div className="summary-container">
          <div className="summary-header">
            <h2>Exam Summary</h2>
            <div className="score-display large-score">
              Final Score: {finalScore} / {examQuestions.length} ({scorePercent}%)
            </div>
            <div className={`pass-fail-badge ${passed ? 'passed' : 'failed'}`}>
              {passed ? 'PASSED' : 'FAILED'} — need more than {PASS_THRESHOLD}% to pass
            </div>
            <button className="start-btn" onClick={restartApp} style={{ width: 'auto', marginTop: '16px' }}>
              Restart Setup
            </button>
          </div>

          <div className="wrong-questions-list">
            <h3>Questions You Got Wrong (or Skipped)</h3>
            {getWrongQuestions().length === 0 ? (
              <p className="perfect-score-text">
                {passed
                  ? 'Congratulations! You passed with a perfect score.'
                  : `You answered every question correctly, but need more than ${PASS_THRESHOLD}% of the exam to pass.`}
              </p>
            ) : (
              getWrongQuestions().map(q => (
                <div key={q.id} className="wrong-question-card">
                  <h4>Question ID: {q.id}</h4>
                  <Question 
                    question={q} 
                    selectedAnswers={Array.isArray(answers[q.id]) ? answers[q.id] : []}
                    selfGradeAnswer={typeof answers[q.id] === 'boolean' ? answers[q.id] : undefined}
                    onSelect={() => {}}
                    onSelfGrade={() => {}}
                    isChecked={true}
                    onCheck={() => {}}
                    onNext={() => {}}
                    isLastQuestion={true}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <main className="main-content">
          <aside className="sidebar">
            <h3>Progress: {checkedCount} / {examQuestions.length} Checked</h3>
            <div className="score-display">
              <strong>Score:</strong> {calculateScore()} / {checkedCount}
            </div>
            <div className="nav-grid">
              {examQuestions.map((q, idx) => {
                let btnClass = 'nav-btn ';
                if (currentIndex === idx) btnClass += 'active ';
                
                if (checkedQuestions[q.id]) {
                  btnClass += isQuestionCorrect(q, answers, true)
                    ? 'correct-nav '
                    : 'incorrect-nav ';
                } else if (hasAnsweredQuestion(q, answers)) {
                  btnClass += 'answered ';
                }

                return (
                  <button 
                    key={q.id}
                    className={btnClass}
                    onClick={() => setCurrentIndex(idx)}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <button className="submit-exam-btn" onClick={finishExam}>
              Finish Exam & View Summary
            </button>
          </aside>

          <section className="question-area">
            {currentQuestion && (
              <>
                <div className="question-header">
                  <h2>Question {currentIndex + 1} of {examQuestions.length} (ID: {currentQuestion.id})</h2>
                </div>
                <Question 
                  question={currentQuestion} 
                  selectedAnswers={Array.isArray(answers[currentQuestion.id]) ? answers[currentQuestion.id] : []}
                  selfGradeAnswer={
                    typeof answers[currentQuestion.id] === 'boolean'
                      ? answers[currentQuestion.id]
                      : undefined
                  }
                  onSelect={(optIdx) => handleSelectAnswer(currentQuestion.id, optIdx)}
                  onSelfGrade={(isCorrect) => handleSelfGrade(currentQuestion.id, isCorrect)}
                  isChecked={checkedQuestions[currentQuestion.id] || false}
                  onCheck={() => checkAnswer(currentQuestion.id)}
                  onNext={handleNext}
                  isLastQuestion={currentIndex === examQuestions.length - 1}
                />
                <div className="question-footer">
                  <button onClick={handlePrev} disabled={currentIndex === 0} className="nav-action-btn">
                    <ChevronLeft /> Previous
                  </button>
                  {currentIndex === examQuestions.length - 1 ? (
                    <button onClick={finishExam} className="nav-action-btn finish-btn">
                      Finish Exam
                    </button>
                  ) : (
                    <button onClick={handleNext} className="nav-action-btn">
                      Next <ChevronRight />
                    </button>
                  )}
                </div>
              </>
            )}
          </section>
        </main>
      )}
    </div>
  );
}

export default App;
