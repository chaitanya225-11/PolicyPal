import React, { useState, useEffect } from 'react';
import { getQuizById, submitQuiz } from '../services/featureService';
import { useNavigate } from 'react-router-dom';

const QuizTaker = ({ quizId, onComplete }) => {
    const [quiz, setQuiz] = useState(null);
    const [answers, setAnswers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState(null);

    useEffect(() => {
        fetchQuiz();
    }, [quizId]);

    const fetchQuiz = async () => {
        try {
            const data = await getQuizById(quizId);
            setQuiz(data);
            setAnswers(new Array(data.questions.length).fill(-1));
        } catch (error) {
            console.error('Error fetching quiz:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAnswerChange = (questionIndex, optionIndex) => {
        const newAnswers = [...answers];
        newAnswers[questionIndex] = optionIndex;
        setAnswers(newAnswers);
    };

    const handleSubmit = async () => {
        if (answers.includes(-1)) {
            return alert('Please answer all questions');
        }

        setSubmitting(true);
        try {
            const resultData = await submitQuiz(quizId, answers);
            setResult(resultData);
        } catch (error) {
            alert('Failed to submit quiz');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Loading quiz...</div>;
    }

    if (result) {
        const percentage = result.score;
        const passed = percentage >= 70;

        return (
            <div className="glass" style={{ padding: '3rem', textAlign: 'center', maxWidth: '500px', margin: '0 auto' }}>
                <div style={{
                    fontSize: '4rem',
                    marginBottom: '1rem'
                }}>
                    {passed ? '🎉' : '📚'}
                </div>
                <h2 style={{ marginBottom: '0.5rem' }}>Quiz Complete!</h2>
                <div style={{
                    fontSize: '3rem',
                    fontWeight: 'bold',
                    color: passed ? '#22c55e' : '#f59e0b',
                    marginBottom: '1rem'
                }}>
                    {percentage.toFixed(0)}%
                </div>
                <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                    You got {result.correctCount} out of {result.totalQuestions} questions correct
                </p>
                <p style={{
                    padding: '12px',
                    borderRadius: '8px',
                    background: passed ? 'rgba(34, 197, 94, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                    color: passed ? '#22c55e' : '#f59e0b',
                    marginBottom: '1.5rem'
                }}>
                    {passed ? '✓ Passed! Great job!' : 'Keep learning and try again!'}
                </p>
                <button
                    className="btn btn-primary"
                    onClick={onComplete}
                >
                    Back to Quizzes
                </button>
            </div>
        );
    }

    return (
        <div>
            <div className="glass" style={{ padding: '2rem', marginBottom: '2rem' }}>
                <h2 style={{ marginBottom: '0.5rem' }}>{quiz.title}</h2>
                <p style={{ color: 'var(--text-muted)' }}>
                    {quiz.questions.length} questions • Passing score: 70%
                </p>
            </div>

            {quiz.questions.map((q, qIndex) => (
                <div key={qIndex} className="glass" style={{ padding: '2rem', marginBottom: '1.5rem' }}>
                    <div style={{ fontWeight: '600', marginBottom: '1rem', fontSize: '1.05rem' }}>
                        {qIndex + 1}. {q.question}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {q.options.map((option, oIndex) => (
                            <label
                                key={oIndex}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    padding: '12px',
                                    borderRadius: '8px',
                                    border: `2px solid ${answers[qIndex] === oIndex ? 'var(--primary)' : 'var(--border)'}`,
                                    background: answers[qIndex] === oIndex ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
                                    cursor: 'pointer',
                                    transition: 'var(--transition)'
                                }}
                            >
                                <input
                                    type="radio"
                                    name={`question-${qIndex}`}
                                    checked={answers[qIndex] === oIndex}
                                    onChange={() => handleAnswerChange(qIndex, oIndex)}
                                    style={{ marginRight: '12px' }}
                                />
                                <span>{option}</span>
                            </label>
                        ))}
                    </div>
                </div>
            ))}

            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                <button
                    className="btn btn-primary"
                    onClick={handleSubmit}
                    disabled={submitting}
                    style={{ padding: '12px 48px' }}
                >
                    {submitting ? 'Submitting...' : 'Submit Quiz'}
                </button>
            </div>
        </div>
    );
};

export default QuizTaker;
