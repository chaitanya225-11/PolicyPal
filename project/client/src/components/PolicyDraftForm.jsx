import React, { useState } from 'react';
import { draftPolicy, createPolicy } from '../services/policyService';

const PolicyDraftForm = ({ onPolicyCreated }) => {
    const [topic, setTopic] = useState('');
    const [requirements, setRequirements] = useState('');
    const [loading, setLoading] = useState(false);
    const [draft, setDraft] = useState('');

    const handleDraft = async () => {
        if (!topic) return alert('Please enter a topic');
        setLoading(true);
        try {
            const data = await draftPolicy(topic, requirements);
            setDraft(data.draft);
        } catch (error) {
            console.error(error);
            alert('Failed to generate draft');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            const newPolicy = await createPolicy({
                title: topic,
                content: draft,
                category: 'General'
            });
            onPolicyCreated(newPolicy);
            setDraft('');
            setTopic('');
            setRequirements('');
            alert('Policy saved successfully!');
        } catch (error) {
            console.error(error);
            alert('Failed to save policy');
        }
    };

    return (
        <div className="glass" style={{ padding: '2rem', marginBottom: '2rem' }}>
            <h3>AI Policy Draft Generator</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                Enter a topic and specific requirements to let Gemini AI draft a policy for you.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>Policy Topic</label>
                    <input
                        className="input"
                        placeholder="e.g. Remote Work Policy"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                    />

                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>Requirements (Optional)</label>
                    <textarea
                        className="input"
                        style={{ height: '120px', resize: 'none' }}
                        placeholder="e.g. Must include hybrid model, internet reimbursement..."
                        value={requirements}
                        onChange={(e) => setRequirements(e.target.value)}
                    />

                    <button
                        className="btn btn-primary"
                        onClick={handleDraft}
                        disabled={loading}
                        style={{ width: '100%' }}
                    >
                        {loading ? 'Generating...' : '✨ Generate Draft'}
                    </button>
                </div>

                <div style={{ position: 'relative' }}>
                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>Generated Content</label>
                    <textarea
                        className="input"
                        style={{ height: '185px', fontSize: '0.85rem', marginBottom: '12px' }}
                        value={draft}
                        readOnly
                        placeholder="Your AI-generated policy will appear here..."
                    />
                    {draft && (
                        <button className="btn btn-primary" onClick={handleSave} style={{ width: '100%' }}>
                            Save to Library
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PolicyDraftForm;
