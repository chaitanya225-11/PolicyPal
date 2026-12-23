import React from 'react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';

const Header = () => {
    const { user, logout } = useAuth();

    return (
        <header className="glass" style={{ marginBottom: '2rem', padding: '1rem 2rem' }}>
            <div className="flex-between">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                        width: '40px',
                        height: '40px',
                        background: 'var(--primary)',
                        borderRadius: '10px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 'bold',
                        fontSize: '20px'
                    }}>P</div>
                    <div>
                        <h2 style={{ margin: 0 }}>PolicyPal</h2>
                        {user && (
                            <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                {user.name} • {user.role}
                            </p>
                        )}
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <ThemeToggle />
                    <button onClick={logout} className="btn btn-outline" style={{ padding: '8px 16px' }}>
                        Logout
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;
