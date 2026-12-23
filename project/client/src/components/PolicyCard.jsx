import React from 'react';

const PolicyCard = ({ policy, onDelete }) => {
    return (
        <div className="glass animate-fade" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="flex-between">
                <span style={{
                    fontSize: '0.75rem',
                    background: 'rgba(99, 102, 241, 0.2)',
                    color: 'var(--primary)',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    fontWeight: '600'
                }}>{policy.category}</span>
                {onDelete && (
                    <button
                        onClick={() => onDelete(policy._id)}
                        style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '1.2rem' }}
                    >
                        ×
                    </button>
                )}
            </div>
            <h3 style={{ fontSize: '1.25rem' }}>{policy.title}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', flexGrow: 1 }}>
                {policy.summary || (policy.content.substring(0, 150) + '...')}
            </p>
            <div className="flex-between" style={{ marginTop: '12px' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {new Date(policy.uploadDate).toLocaleDateString()}
                </span>
                <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                    View Details
                </button>
            </div>
        </div>
    );
};

export default PolicyCard;
