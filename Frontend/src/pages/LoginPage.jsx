import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FiUser, FiLock, FiHexagon, FiArrowRight, FiZap, FiShield } from 'react-icons/fi';
import { Button, Form, ButtonGroup, Badge } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
    const navigate = useNavigate();
    const [role, setRole] = useState('participant');
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [errors, setErrors] = useState({});
    const { login } = useAuth();

    const handleLogin = async (e) => {
        e.preventDefault();
        const newErrors = {};

        if (!formData.username) newErrors.username = "Identification required";
        if (!formData.password) newErrors.password = "Access code required";

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        try {
            const result = await login(formData.username, formData.password);
            if (result.success) {
                const userInfo = JSON.parse(localStorage.getItem('userInfo'));
                if (userInfo.role === 'admin' || userInfo.role === 'coordinator') {
                    navigate('/admin/dashboard');
                } else {
                    navigate('/participant/results');
                }
            } else {
                setErrors({ general: result.message });
            }
        } catch (err) {
            console.error('Login error:', err);
            const errorMessage = err.response?.data?.message || 'Access Denied: Connection lost';
            setErrors({ general: errorMessage });
        }
    };

    return (
        <div className="d-flex align-items-center justify-content-center min-vh-100 position-relative px-3 overflow-hidden auth-bg">
            <div className="glass-panel p-5 animate-fade-in auth-card">
                <div className="mb-5 text-center">
                    <div className="login-logo mb-4" style={{ background: 'rgba(191, 122, 255, 0.05)', border: '1px solid rgba(191, 122, 255, 0.1)' }}>
                        <FiHexagon size={48} className="icon-glow" style={{ color: 'var(--accent-primary)', filter: 'drop-shadow(0 0 10px var(--accent-glow))' }} />
                    </div>
                    <Badge bg="transparent" className="border border-primary border-opacity-20 text-primary mb-3 px-3 py-2 text-uppercase ls-2 fw-bold" style={{ borderColor: 'rgba(191, 122, 255, 0.2) !important', color: 'var(--accent-primary) !important' }}>
                        Secure Authentication
                    </Badge>
                    <h1 className="fw-bold text-white mb-2 tracking-tight">Identity <span className="text-gradient">Verification</span></h1>
                    <p className="text-muted small ls-1">Initialize your operational session</p>
                </div>

                <div className="role-selector mb-4">
                    <div className={`role-option ${role === 'participant' ? 'active' : ''}`} onClick={() => setRole('participant')}>
                        <FiUser /> <span>AGENT</span>
                    </div>
                    <div className={`role-option ${role === 'admin' ? 'active' : ''}`} onClick={() => setRole('admin')}>
                        <FiShield /> <span>COMMAND</span>
                    </div>
                </div>

                <Form onSubmit={handleLogin}>
                    <Form.Group className="mb-4">
                        <Form.Label className="auth-label">CALLSIGN / COMM-LINK</Form.Label>
                        <div className="glass-input-wrapper">
                            <FiUser className="input-icon" />
                            <Form.Control
                                type="text"
                                placeholder="Enter your identifier"
                                value={formData.username}
                                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                className={`glass-input shadow-none ${errors.username ? 'is-invalid' : ''}`}
                            />
                        </div>
                        {errors.username && <small className="text-danger-custom mt-1 d-block">{errors.username}</small>}
                    </Form.Group>

                    <Form.Group className="mb-5">
                        <Form.Label className="auth-label">ACCESS CODE</Form.Label>
                        <div className="glass-input-wrapper">
                            <FiLock className="input-icon" />
                            <Form.Control
                                type="password"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                className={`glass-input shadow-none ${errors.password ? 'is-invalid' : ''}`}
                            />
                        </div>
                        {errors.password && <small className="text-danger-custom mt-1 d-block">{errors.password}</small>}
                    </Form.Group>

                    {errors.general && (
                        <div className="error-box p-3 mb-4 rounded-3 text-center">
                            <FiZap className="me-2" /> {errors.general}
                        </div>
                    )}

                    <Button type="submit" className="btn-primary w-100 py-3 fw-bold ls-1 d-flex align-items-center justify-content-center gap-3 fs-5 shadow-glow transition-300">
                        ESTABLISH CONNECTION <FiArrowRight />
                    </Button>
                </Form>

                <div className="mt-5 text-center">
                    <p className="text-muted small ls-1">
                        UNREGISTERED AGENT? <Link to="/register" className="fw-bold text-primary text-decoration-none ms-2">INITIALIZE ACCOUNT</Link>
                    </p>
                </div>
            </div>

            {/* Background cinematic elements */}
            <div className="ray ray-1"></div>
            <div className="ray ray-2"></div>
            <div className="ray ray-3"></div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .auth-bg { background: radial-gradient(circle at center, #0a0910 0%, #050508 100%); }
                .auth-card { max-width: 480px; width: 100%; z-index: 10; border: 1px solid rgba(191, 122, 255, 0.1) !important; shadow: 0 20px 50px rgba(0,0,0,0.8); }
                .login-logo { display: inline-flex; p: 20px; border-radius: 20px; }
                .icon-glow { filter: drop-shadow(0 0 10px var(--accent-glow)); }
                
                .role-selector { display: flex; background: rgba(0,0,0,0.4); border-radius: 12px; padding: 6px; border: 1px solid rgba(191, 122, 255, 0.1); }
                .role-option { flex: 1; text-align: center; padding: 10px; border-radius: 8px; cursor: pointer; transition: all 0.3s ease; color: #94a3b8; font-weight: 700; font-size: 0.8rem; letter-spacing: 1px; display: flex; align-items: center; justify-content: center; gap: 8px; }
                .role-option.active { background: var(--accent-primary); color: #000; box-shadow: 0 4px 15px var(--accent-glow); }
                
                .auth-label { font-size: 0.7rem; color: #94a3b8; font-weight: 800; letter-spacing: 2px; margin-bottom: 12px; margin-left: 4px; }
                .glass-input-wrapper { position: relative; display: flex; align-items: center; }
                .input-icon { position: absolute; left: 16px; color: var(--accent-primary); }
                .glass-input { background: rgba(255, 255, 255, 0.02) !important; border: 1px solid rgba(255, 255, 255, 0.05) !important; color: #fff !important; padding: 14px 16px 14px 48px !important; border-radius: 12px !important; transition: all 0.3s ease !important; }
                .glass-input:focus { border-color: var(--accent-secondary) !important; background: rgba(255, 255, 255, 0.04) !important; box-shadow: 0 0 15px var(--neon-cyan-glow) !important; }
                .text-danger-custom { color: #f87171; font-weight: 500; font-size: 0.75rem; }
                .error-box { background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.2); color: #f87171; font-weight: 600; font-size: 0.85rem; }
                
                .shadow-glow { box-shadow: 0 0 25px var(--accent-glow); }
                .transition-300:hover { transform: translateY(-3px); }
                .ls-2 { letter-spacing: 2px; }
                .tracking-tight { letter-spacing: -0.025em; }
                
                .ray { position: absolute; width: 600px; height: 600px; border-radius: 50%; filter: blur(150px); opacity: 0.12; pointer-events: none; }
                .ray-1 { top: -10%; right: -5%; background: var(--accent-primary); }
                .ray-2 { bottom: -10%; left: -5%; background: var(--accent-secondary); }
                .ray-3 { top: 40%; left: 10%; width: 300px; height: 300px; background: var(--accent-primary); opacity: 0.05; }
            `}} />
        </div>
    );
};

export default LoginPage;
