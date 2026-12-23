import React, { useState, useEffect } from 'react';
import { getQuizzes } from '../services/featureService';
import QuizTaker from './QuizTaker';

const QuizList = () => {
    const [quizzes, setQuizzes] = useState([]);
    const [selectedQuiz, setSelectedQuiz] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchQuizzes();
    }, []);

    const fetchQuizzes = async () => {
        try {
            const data = await getQuizzes();
            setQuizzes(data);
        } catch (error) {
            console.error('Error fetching quizzes:', error);
        } finally {
            setLoading(false);
        }
    };

    if (selectedQuiz) {
        return <QuizTaker quizId={selectedQuiz} onComplete={() => setSelectedQuiz(null)} />;
    }

    return (
        <div>
            <h2 style={{ marginBottom: '0.5rem' }}>Available Quizzes</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
                Test your knowledge of company policies
            </p>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Loading quizzes...</div>
            ) : quizzes.length === 0 ? (
                <div className="glass" style={{ padding: '3rem', textAlign: 'center' }}>
                    <p style={{ color: 'var(--text-muted)' }}>No quizzes available yet</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                    {quizzes.map(quiz => (
                        <div key={quiz._id} className="glass animate-fade" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
                            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{quiz.title}</h3>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem', flexGrow: 1 }}>
                                {quiz.questions.length} questions
                            </p>
                            <button
                                className="btn btn-primary"
                                onClick={() => setSelectedQuiz(quiz._id)}
                                style={{ width: '100%' }}
                            >
                                Start Quiz
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default QuizList;
