import React, { useState } from 'react';
import { uploadPolicy } from '../services/policyService';

const UploadModal = ({ isOpen, onClose, onUploadSuccess }) => {
    const [file, setFile] = useState(null);
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState('General');
    const [uploading, setUploading] = useState(false);

    if (!isOpen) return null;

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file) return alert('Please select a file');

        const formData = new FormData();
        formData.append('file', file);
        formData.append('title', title);
        formData.append('category', category);

        setUploading(true);
        try {
            const newPolicy = await uploadPolicy(formData);
            onUploadSuccess(newPolicy);
            onClose();
        } catch (error) {
            console.error(error);
            alert('Upload failed');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            backdropFilter: 'blur(8px)'
        }}>
            <div className="glass animate-fade" style={{ padding: '2.5rem', width: '450px' }}>
                <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ margin: 0 }}>Upload Policy (PDF)</h3>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '1.5rem' }}>×</button>
                </div>

                <form onSubmit={handleUpload}>
                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>Document Title</label>
                    <input
                        className="input"
                        placeholder="e.g. Employee Handbook 2026"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                    />

                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>Category</label>
                    <select
                        className="input"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                    >
                        <option value="General">General</option>
                        <option value="Benefits">Benefits</option>
                        <option value="Conduct">Conduct</option>
                        <option value="Leave">Leave</option>
                        <option value="Remote Work">Remote Work</option>
                    </select>

                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>Select PDF</label>
                    <input
                        type="file"
                        accept=".pdf"
                        className="input"
                        onChange={(e) => setFile(e.target.files[0])}
                    />

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%', marginTop: '1rem' }}
                        disabled={uploading}
                    >
                        {uploading ? 'Uploading & Indexing...' : 'Upload & Process'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default UploadModal;
