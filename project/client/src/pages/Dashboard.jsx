import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import PolicyCard from '../components/PolicyCard';
import PolicyDraftForm from '../components/PolicyDraftForm';
import UploadModal from '../components/UploadModal';
import ChatWidget from '../components/ChatWidget';
import QuizManager from '../components/QuizManager';
import QuizList from '../components/QuizList';
import FeedbackForm from '../components/FeedbackForm';
import FeedbackDashboard from '../components/FeedbackDashboard';
import { getPolicies, searchPolicies, deletePolicy } from '../services/policyService';
import { useAuth } from '../context/AuthContext';

function Dashboard() {
    const [policies, setPolicies] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('policies');
    const { isHR } = useAuth();

    const fetchPolicies = async () => {
        setLoading(true);
        try {
            const data = await getPolicies();
            setPolicies(data);
        } catch (error) {
            console.error('Error fetching policies:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPolicies();
    }, []);

    const handleSearch = async (e) => {
        const query = e.target.value;
        setSearchQuery(query);
        if (query.length > 2) {
            try {
                const results = await searchPolicies(query);
                setPolicies(results);
            } catch (error) {
                console.error('Search error:', error);
            }
        } else if (query.length === 0) {
            fetchPolicies();
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this policy?')) {
            try {
                await deletePolicy(id);
                setPolicies(policies.filter(p => p._id !== id));
            } catch (error) {
                alert('Delete failed');
            }
        }
    };

    const tabs = [
        { id: 'policies', label: 'Policies', icon: '📄' },
        { id: 'quizzes', label: 'Quizzes', icon: '📝' },
        { id: 'feedback', label: 'Feedback', icon: '💬' }
    ];

    return (
        <div className="container">
            <Header />

            <main>
                {/* Tab Navigation */}
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid var(--border)' }}>
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            style={{
                                background: 'none',
                                border: 'none',
                                padding: '1rem 1.5rem',
                                cursor: 'pointer',
                                color: activeTab === tab.id ? 'var(--primary)' : 'var(--text-muted)',
                                borderBottom: activeTab === tab.id ? '2px solid var(--primary)' : 'none',
                                fontWeight: activeTab === tab.id ? '600' : '400',
                                fontSize: '0.95rem'
                            }}
                        >
                            {tab.icon} {tab.label}
                        </button>
                    ))}
                </div>

                {/* Policies Tab */}
                {activeTab === 'policies' && (
                    <>
                        <div className="flex-between" style={{ marginBottom: '2rem' }}>
                            <div>
                                <h1 style={{ margin: 0 }}>HR Policy Library</h1>
                                <p style={{ color: 'var(--text-muted)' }}>
                                    {isHR() ? 'Manage, draft, and search your organization\'s policies.' : 'Browse and search company policies.'}
                                </p>
                            </div>
                            {isHR() && (
                                <button className="btn btn-primary" onClick={() => setIsUploadOpen(true)}>
                                    📤 Upload PDF
                                </button>
                            )}
                        </div>

                        {isHR() && <PolicyDraftForm onPolicyCreated={(newPolicy) => setPolicies([newPolicy, ...policies])} />}

                        <div className="glass" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
                            <div className="flex-between">
                                <h3 style={{ margin: 0 }}>All Policies</h3>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <div style={{ position: 'relative', flex: 1 }}>
                                        <input
                                            className="input"
                                            style={{ marginBottom: 0, paddingLeft: '40px' }}
                                            placeholder="Semantic search..."
                                            value={searchQuery}
                                            onChange={handleSearch}
                                        />
                                        <span style={{ position: 'absolute', left: '14px', top: '10px', color: 'var(--text-muted)' }}>🔍</span>
                                    </div>
                                    <button className="btn btn-primary" onClick={() => handleSearch({ target: { value: searchQuery } })}>
                                        Search
                                    </button>
                                </div>
                            </div>
                        </div>

                        {loading ? (
                            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Loading policies...</div>
                        ) : (
                            <div className="grid-cols-3">
                                {policies.map(policy => (
                                    <PolicyCard
                                        key={policy._id}
                                        policy={policy}
                                        onDelete={isHR() ? handleDelete : null}
                                    />
                                ))}
                                {policies.length === 0 && (
                                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                                        No policies found. {isHR() && 'Start by drafting one or uploading a PDF.'}
                                    </div>
                                )}
                            </div>
                        )}
                    </>
                )}

                {/* Quizzes Tab */}
                {activeTab === 'quizzes' && (
                    <>
                        <h1 style={{ marginBottom: '0.5rem' }}>Compliance Quizzes</h1>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
                            {isHR() ? 'Generate and manage AI-powered quizzes to test employee understanding.' : 'Test your knowledge of company policies.'}
                        </p>
                        {isHR() ? <QuizManager /> : <QuizList />}
                    </>
                )}

                {/* Feedback Tab */}
                {activeTab === 'feedback' && (
                    <>
                        <h1 style={{ marginBottom: '0.5rem' }}>Employee Feedback</h1>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
                            {isHR() ? 'View and analyze anonymous employee feedback.' : 'Share your thoughts and suggestions anonymously.'}
                        </p>
                        {isHR() ? <FeedbackDashboard /> : <FeedbackForm />}
                    </>
                )}
            </main>

            {isHR() && (
                <UploadModal
                    isOpen={isUploadOpen}
                    onClose={() => setIsUploadOpen(false)}
                    onUploadSuccess={(newPolicy) => setPolicies([newPolicy, ...policies])}
                />
            )}

            {!isHR() && <ChatWidget />}
        </div>
    );
}

export default Dashboard;
