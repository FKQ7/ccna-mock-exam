export const PASS_THRESHOLD = 85;

export const isImageOnlyQuestion = (question) =>
  !question?.options || question.options.length === 0;

export const hasAnsweredQuestion = (question, answers) => {
  const value = answers[question.id];
  if (isImageOnlyQuestion(question)) {
    return typeof value === 'boolean';
  }
  return Array.isArray(value) && value.length > 0;
};

export const isQuestionCorrect = (question, answers, isChecked) => {
  if (!isChecked) return false;

  if (isImageOnlyQuestion(question)) {
    return answers[question.id] === true;
  }

  const qAnswers = answers[question.id] || [];
  const correctIndices = question.options
    .map((opt, idx) => (opt.is_correct ? idx : -1))
    .filter((idx) => idx !== -1);

  return (
    correctIndices.length > 0 &&
    qAnswers.length === correctIndices.length &&
    qAnswers.every((ans) => correctIndices.includes(ans))
  );
};

export const getScorePercent = (score, total) =>
  total > 0 ? Math.round((score / total) * 100) : 0;

export const hasPassedExam = (score, total) =>
  getScorePercent(score, total) > PASS_THRESHOLD;
