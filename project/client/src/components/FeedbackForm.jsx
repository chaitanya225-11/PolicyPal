import React, { useState } from 'react';
import { submitFeedback } from '../services/featureService';

const FeedbackForm = () => {
    const [content, setContent] = useState('');
    const [category, setCategory] = useState('Other');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!content.trim()) return;

        setLoading(true);
        try {
            await submitFeedback(content, category);
            setSuccess(true);
            setContent('');
            setCategory('Other');
            setTimeout(() => setSuccess(false), 3000);
        } catch (error) {
            alert('Failed to submit feedback');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="glass" style={{ padding: '2rem' }}>
            <h3>Anonymous Feedback</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                Share your thoughts, concerns, or suggestions anonymously. Your feedback helps us improve.
            </p>

            {success && (
                <div style={{
                    background: 'rgba(34, 197, 94, 0.1)',
                    border: '1px solid #22c55e',
                    padding: '12px',
                    borderRadius: '8px',
                    marginBottom: '1rem',
                    color: '#22c55e',
                    fontSize: '0.9rem'
                }}>
                    ✓ Feedback submitted successfully!
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>Category</label>
                <select
                    className="input"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                >
                    <option value="Policy Feedback">Policy Feedback</option>
                    <option value="Workplace Concern">Workplace Concern</option>
                    <option value="Suggestion">Suggestion</option>
                    <option value="Other">Other</option>
                </select>

                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>Your Feedback</label>
                <textarea
                    className="input"
                    style={{ height: '150px', resize: 'vertical' }}
                    placeholder="Share your thoughts..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    required
                />

                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                    🔒 This feedback is completely anonymous. No identifying information is collected.
                </p>

                <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ width: '100%' }}
                    disabled={loading}
                >
                    {loading ? 'Submitting...' : 'Submit Feedback'}
                </button>
            </form>
        </div>
    );
};

export default FeedbackForm;
