import React, { useState, useEffect } from 'react';
import { getAllFeedback, analyzeFeedback, getFeedbackStats } from '../services/featureService';
import { getQuizzes, getQuizResults } from '../services/featureService';

const FeedbackDashboard = () => {
    const [feedback, setFeedback] = useState([]);
    const [stats, setStats] = useState(null);
    const [analysis, setAnalysis] = useState(null);
    const [loading, setLoading] = useState(true);
    const [analyzing, setAnalyzing] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [feedbackData, statsData] = await Promise.all([
                getAllFeedback(),
                getFeedbackStats()
            ]);
            setFeedback(feedbackData);
            setStats(statsData);
        } catch (error) {
            console.error('Error fetching feedback:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAnalyze = async () => {
        setAnalyzing(true);
        try {
            const result = await analyzeFeedback({});
            setAnalysis(result.analysis);
        } catch (error) {
            console.error('Analysis error:', error);
            alert('Failed to analyze feedback');
        } finally {
            setAnalyzing(false);
        }
    };

    if (loading) {
        return <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Loading feedback...</div>;
    }

    return (
        <div>
            {/* Stats Overview */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                <div className="glass" style={{ padding: '1.5rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary)' }}>{stats?.total || 0}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Total Feedback</div>
                </div>
                <div className="glass" style={{ padding: '1.5rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#22c55e' }}>{stats?.last30Days || 0}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Last 30 Days</div>
                </div>
                {stats?.byCategory?.map(cat => (
                    <div key={cat._id} className="glass" style={{ padding: '1.5rem', textAlign: 'center' }}>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary)' }}>{cat.count}</div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{cat._id}</div>
                    </div>
                ))}
            </div>

            {/* AI Analysis */}
            <div className="glass" style={{ padding: '2rem', marginBottom: '2rem' }}>
                <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ margin: 0 }}>AI-Powered Analysis</h3>
                    <button
                        className="btn btn-primary"
                        onClick={handleAnalyze}
                        disabled={analyzing || feedback.length === 0}
                    >
                        {analyzing ? 'Analyzing...' : '🤖 Analyze Feedback'}
                    </button>
                </div>

                {analysis ? (
                    <div>
                        <div style={{ marginBottom: '1.5rem' }}>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Overall Sentiment</div>
                            <div style={{
                                display: 'inline-block',
                                padding: '6px 12px',
                                borderRadius: '6px',
                                background: analysis.overallSentiment === 'positive' ? 'rgba(34, 197, 94, 0.2)' :
                                    analysis.overallSentiment === 'negative' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(156, 163, 175, 0.2)',
                                color: analysis.overallSentiment === 'positive' ? '#22c55e' :
                                    analysis.overallSentiment === 'negative' ? '#ef4444' : '#9ca3af',
                                fontWeight: '600',
                                textTransform: 'capitalize'
                            }}>
                                {analysis.overallSentiment}
                            </div>
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Key Themes</div>
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                {analysis.keyThemes?.map((theme, i) => (
                                    <span key={i} style={{
                                        background: 'rgba(99, 102, 241, 0.2)',
                                        color: 'var(--primary)',
                                        padding: '4px 10px',
                                        borderRadius: '4px',
                                        fontSize: '0.85rem'
                                    }}>
                                        {theme}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {analysis.urgentIssues?.length > 0 && (
                            <div style={{ marginBottom: '1.5rem' }}>
                                <div style={{ fontSize: '0.85rem', color: '#ef4444', marginBottom: '8px', fontWeight: '600' }}>⚠️ Urgent Issues</div>
                                <ul style={{ margin: 0, paddingLeft: '1.5rem', color: 'var(--text-muted)' }}>
                                    {analysis.urgentIssues.map((issue, i) => (
                                        <li key={i} style={{ marginBottom: '4px' }}>{issue}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        <div style={{ marginBottom: '1.5rem' }}>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Recommendations</div>
                            <ul style={{ margin: 0, paddingLeft: '1.5rem', color: 'var(--text-muted)' }}>
                                {analysis.recommendations?.map((rec, i) => (
                                    <li key={i} style={{ marginBottom: '4px' }}>{rec}</li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Summary</div>
                            <p style={{ margin: 0, color: 'var(--text-main)' }}>{analysis.summary}</p>
                        </div>
                    </div>
                ) : (
                    <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
                        Click "Analyze Feedback" to get AI-powered insights
                    </p>
                )}
            </div>

            {/* Feedback List */}
            <div className="glass" style={{ padding: '1.5rem' }}>
                <h3>Recent Feedback</h3>
                {feedback.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
                        No feedback submitted yet
                    </p>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                        {feedback.slice(0, 10).map(item => (
                            <div key={item._id} className="glass" style={{ padding: '1rem' }}>
                                <div className="flex-between" style={{ marginBottom: '8px' }}>
                                    <span style={{
                                        fontSize: '0.75rem',
                                        background: 'rgba(99, 102, 241, 0.2)',
                                        color: 'var(--primary)',
                                        padding: '4px 8px',
                                        borderRadius: '4px',
                                        fontWeight: '600'
                                    }}>
                                        {item.category}
                                    </span>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                        {new Date(item.submittedAt).toLocaleDateString()}
                                    </span>
                                </div>
                                <p style={{ margin: 0, fontSize: '0.9rem' }}>{item.content}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default FeedbackDashboard;
