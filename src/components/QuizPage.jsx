import React, { useState } from 'react';
import './quiz.css';

const Quiz = () => {
    const questions = [
        {
            questionText: 'What is the largest species of shark?',
            answerOptions: [
                { answerText: 'Great White Shark', isCorrect: false },
                { answerText: 'Whale Shark', isCorrect: true },
                { answerText: 'Tiger Shark', isCorrect: false },
                { answerText: 'Hammerhead Shark', isCorrect: false },
            ],
        },
        {
            questionText: 'Which of these creatures is known for its ability to change color?',
            answerOptions: [
                { answerText: 'Dolphin', isCorrect: false },
                { answerText: 'Sea Otter', isCorrect: false },
                { answerText: 'Octopus', isCorrect: true },
                { answerText: 'Starfish', isCorrect: false },
            ],
        },
        {
            questionText: 'What is a group of fish called?',
            answerOptions: [
                { answerText: 'A school', isCorrect: true },
                { answerText: 'A herd', isCorrect: false },
                { answerText: 'A flock', isCorrect: false },
                { answerText: 'A pod', isCorrect: false },
            ],
        },
        {
            questionText: 'Which marine animal is known for its intelligence and complex social structures?',
            answerOptions: [
                { answerText: 'Jellyfish', isCorrect: false },
                { answerText: 'Sea Urchin', isCorrect: false },
                { answerText: 'Clownfish', isCorrect: false },
                { answerText: 'Dolphin', isCorrect: true },
            ],
        },
        {
            questionText: 'How many hearts does an octopus have?',
            answerOptions: [
                { answerText: 'One', isCorrect: false },
                { answerText: 'Two', isCorrect: false },
                { answerText: 'Three', isCorrect: true },
                { answerText: 'Four', isCorrect: false },
            ],
        },
        {
            questionText: 'What is the longest-living mammal?',
            answerOptions: [
                { answerText: 'Blue Whale', isCorrect: false },
                { answerText: 'Bowhead Whale', isCorrect: true },
                { answerText: 'Sperm Whale', isCorrect: false },
                { answerText: 'Humpback Whale', isCorrect: false },
            ],
        },
        {
            questionText: 'Which part of a coral reef is alive?',
            answerOptions: [
                { answerText: 'The entire structure', isCorrect: false },
                { answerText: 'Only the colorful tips', isCorrect: false },
                { answerText: 'The outer layer of polyps', isCorrect: true },
                { answerText: 'The rocky base', isCorrect: false },
            ],
        },
        {
            questionText: 'What causes tides?',
            answerOptions: [
                { answerText: "The Earth's rotation", isCorrect: false },
                { answerText: 'The gravitational pull of the Moon and Sun', isCorrect: true },
                { answerText: 'Underwater earthquakes', isCorrect: false },
                { answerText: 'The wind', isCorrect: false },
            ],
        },
        {
            questionText: 'Which of these is NOT a crustacean?',
            answerOptions: [
                { answerText: 'Crab', isCorrect: false },
                { answerText: 'Lobster', isCorrect: false },
                { answerText: 'Shrimp', isCorrect: false },
                { answerText: 'Squid', isCorrect: true },
            ],
        },
        {
            questionText: 'The Great Barrier Reef is located off the coast of which country?',
            answerOptions: [
                { answerText: 'Brazil', isCorrect: false },
                { answerText: 'Australia', isCorrect: true },
                { answerText: 'South Africa', isCorrect: false },
                { answerText: 'Japan', isCorrect: false },
            ],
        },
    ];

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
        <div className="quiz-container">
            {showScore ? (
                <div className="quiz-results">
                    <h2>Quiz Complete!</h2>
                    <p>Your Score: <span className="score">{score}/{questions.length}</span></p>
                    <p className="feedback">
                        {score > 7 ? "Great job! You're a marine biology expert." : "Good effort! Keep learning about our oceans."}
                    </p>
                    <button className="quiz-button" onClick={handleRestartQuiz}>Try Again</button>
                </div>
            ) : (
                <>
                    <div className="quiz-header">
                        <h1>Marine Biology Quiz</h1>
                        <p>Test your knowledge of the ocean's wonders!</p>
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
    );
};

export default Quiz;