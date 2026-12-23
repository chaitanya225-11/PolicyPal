import React, { useState, useEffect } from 'react';
import { getPolicies } from '../services/policyService';
import { generateQuiz, getQuizzes, deleteQuiz } from '../services/featureService';

const QuizManager = () => {
    const [policies, setPolicies] = useState([]);
    const [quizzes, setQuizzes] = useState([]);
    const [selectedPolicy, setSelectedPolicy] = useState('');
    const [quizTitle, setQuizTitle] = useState('');
    const [numQuestions, setNumQuestions] = useState(5);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [policiesData, quizzesData] = await Promise.all([
                getPolicies(),
                getQuizzes()
            ]);
            setPolicies(policiesData);
            setQuizzes(quizzesData);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const handleGenerate = async (e) => {
        e.preventDefault();
        if (!selectedPolicy) return alert('Please select a policy');

        setLoading(true);
        try {
            await generateQuiz(selectedPolicy, quizTitle, numQuestions);
            alert('Quiz generated successfully!');
            setSelectedPolicy('');
            setQuizTitle('');
            setNumQuestions(5);
            fetchData();
        } catch (error) {
            alert('Failed to generate quiz');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this quiz?')) return;
        try {
            await deleteQuiz(id);
            setQuizzes(quizzes.filter(q => q._id !== id));
        } catch (error) {
            alert('Failed to delete quiz');
        }
    };

    return (
        <div>
            <div className="glass" style={{ padding: '2rem', marginBottom: '2rem' }}>
                <h3>Generate Compliance Quiz</h3>
                <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                    Create AI-generated quizzes to test employee understanding of policies.
                </p>

                <form onSubmit={handleGenerate}>
                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>Select Policy</label>
                    <select
                        className="input"
                        value={selectedPolicy}
                        onChange={(e) => setSelectedPolicy(e.target.value)}
                        required
                    >
                        <option value="">Choose a policy...</option>
                        {policies.map(p => (
                            <option key={p._id} value={p._id}>{p.title}</option>
                        ))}
                    </select>

                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>Quiz Title (Optional)</label>
                    <input
                        className="input"
                        placeholder="Leave blank to auto-generate"
                        value={quizTitle}
                        onChange={(e) => setQuizTitle(e.target.value)}
                    />

                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>Number of Questions</label>
                    <input
                        type="number"
                        className="input"
                        min="3"
                        max="10"
                        value={numQuestions}
                        onChange={(e) => setNumQuestions(parseInt(e.target.value))}
                    />

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%' }}
                        disabled={loading}
                    >
                        {loading ? 'Generating Quiz...' : '✨ Generate Quiz'}
                    </button>
                </form>
            </div>

            <div className="glass" style={{ padding: '1.5rem' }}>
                <h3>Existing Quizzes</h3>
                {quizzes.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
                        No quizzes yet. Generate one above!
                    </p>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                        {quizzes.map(quiz => (
                            <div key={quiz._id} className="glass" style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <h4 style={{ margin: 0, fontSize: '1rem' }}>{quiz.title}</h4>
                                    <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                        {quiz.questions.length} questions • Created {new Date(quiz.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                                <button
                                    onClick={() => handleDelete(quiz._id)}
                                    style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '1.2rem' }}
                                >
                                    ×
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default QuizManager;
