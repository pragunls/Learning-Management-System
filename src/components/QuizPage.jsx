import React, { useState } from 'react';
import './QuizPage.css';

const Quiz = () => {
    const questions =
        [
            {
                questionText: 'What does "AI" stand for?',
                answerOptions: [
                    { answerText: 'Automated Integration', isCorrect: false },
                    { answerText: 'Artificial Intelligence', isCorrect: true },
                    { answerText: 'Advanced Interface', isCorrect: false },
                    { answerText: 'Algorithmic Input', isCorrect: false },
                ],
            },
            {
                questionText: 'Which of the following is a type of Machine Learning?',
                answerOptions: [
                    { answerText: 'Supervised Learning', isCorrect: true },
                    { answerText: 'Autonomous Driving', isCorrect: false },
                    { answerText: 'Computer Vision', isCorrect: false },
                    { answerText: 'Natural Language', isCorrect: false },
                ],
            },
            {
                questionText: 'In supervised learning, data is labeled with:',
                answerOptions: [
                    { answerText: 'Expected outputs', isCorrect: true },
                    { answerText: 'Random numbers', isCorrect: false },
                    { answerText: 'Unlabeled inputs', isCorrect: false },
                    { answerText: 'No outputs', isCorrect: false },
                ],
            },
            {
                questionText: 'Which algorithm is commonly used for classification tasks?',
                answerOptions: [
                    { answerText: 'K-Means', isCorrect: false },
                    { answerText: 'Linear Regression', isCorrect: false },
                    { answerText: 'Decision Tree', isCorrect: true },
                    { answerText: 'PCA', isCorrect: false },
                ],
            },
            {
                questionText: 'What is "overfitting" in machine learning?',
                answerOptions: [
                    { answerText: 'The model performs poorly on training data', isCorrect: false },
                    { answerText: 'The model memorizes training data but fails on new data', isCorrect: true },
                    { answerText: 'The model is too simple', isCorrect: false },
                    { answerText: 'The model generalizes perfectly', isCorrect: false },
                ],
            },
            {
                questionText: 'Which library is most commonly used for deep learning in Python?',
                answerOptions: [
                    { answerText: 'NumPy', isCorrect: false },
                    { answerText: 'TensorFlow', isCorrect: true },
                    { answerText: 'Matplotlib', isCorrect: false },
                    { answerText: 'Pandas', isCorrect: false },
                ],
            },
            {
                questionText: 'What does a confusion matrix measure?',
                answerOptions: [
                    { answerText: 'Training accuracy only', isCorrect: false },
                    { answerText: 'Model speed', isCorrect: false },
                    { answerText: 'Classification performance', isCorrect: true },
                    { answerText: 'Clustering quality', isCorrect: false },
                ],
            },
            {
                questionText: 'Which of these is an unsupervised learning algorithm?',
                answerOptions: [
                    { answerText: 'Decision Tree', isCorrect: false },
                    { answerText: 'K-Means Clustering', isCorrect: true },
                    { answerText: 'Linear Regression', isCorrect: false },
                    { answerText: 'Logistic Regression', isCorrect: false },
                ],
            },
            {
                questionText: 'What is the main goal of reinforcement learning?',
                answerOptions: [
                    { answerText: 'Find patterns in unlabeled data', isCorrect: false },
                    { answerText: 'Predict continuous outcomes', isCorrect: false },
                    { answerText: 'Maximize cumulative rewards through trial and error', isCorrect: true },
                    { answerText: 'Minimize training loss only', isCorrect: false },
                ],
            },
            {
                questionText: 'Which of the following best describes a neural network?',
                answerOptions: [
                    { answerText: 'A group of interconnected nodes inspired by the human brain', isCorrect: true },
                    { answerText: 'A simple linear equation', isCorrect: false },
                    { answerText: 'A random decision maker', isCorrect: false },
                    { answerText: 'A database search algorithm', isCorrect: false },
                ],
            },
        ]


    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [score, setScore] = useState(0);
    const [showScore, setShowScore] = useState(false);

    const handleAnswerOptionClick = (isCorrect) => {
        if (isCorrect) {
            setScore(score + 1);
        }

        const nextQuestion = currentQuestion + 1;
        if (nextQuestion < questions.length) {
            setCurrentQuestion(nextQuestion);
        } else {
            setShowScore(true);
        }
    };

    const handleRestartQuiz = () => {
        setCurrentQuestion(0);
        setScore(0);
        setShowScore(false);
    };

    return (
        <div className="quiz-page">
            <div className="quiz-container">
                {showScore ? (
                    <div className="quiz-results">
                        <h2>Quiz Complete!</h2>
                        <p style={{
                            padding: '2rem 0',
                            fontSize: '1.2rem'
                        }}
                        >Your Score: <span className="score">{score}/{questions.length}</span></p>
                        <p className="feedback">
                            {score > 7 ? "Great job! You're an AIML expert." : "Good effort! Keep learning more about AI."}
                        </p>
                        <button className="quiz-button" onClick={handleRestartQuiz}>Try Again</button>
                    </div>
                ) : (
                    <>
                        <div className="quiz-header">
                            <h1>AIML Basics Quiz</h1>
                            <p>Test your knowledge of the basics of AIML.</p>
                        </div>

                        <div className="quiz-card" id={`question-${currentQuestion + 1}`}>
                            <div className="progress-text">Question {currentQuestion + 1} of {questions.length}</div>
                            <h2 className="question-text">{questions[currentQuestion].questionText}</h2>
                            <div className="options-grid">
                                {questions[currentQuestion].answerOptions.map((option, index) => (
                                    <div
                                        key={index}
                                        className="option-card"
                                        onClick={() => handleAnswerOptionClick(option.isCorrect)}
                                    >
                                        {String.fromCharCode(65 + index)}. {option.answerText}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="quiz-footer">
                            <p>Select an answer to proceed to the next question.</p>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default Quiz;