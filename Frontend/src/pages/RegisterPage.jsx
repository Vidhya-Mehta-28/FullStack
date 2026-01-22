import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FiUser, FiMail, FiLock, FiPhone, FiHexagon, FiArrowRight, FiShield, FiUserPlus, FiZap } from 'react-icons/fi';
import { Form, Button, Row, Col, Badge } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
        role: 'student'
    });
    const [errors, setErrors] = useState({});
    const { register } = useAuth();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (errors[e.target.name]) {
            setErrors({ ...errors, [e.target.name]: null });
        }
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.fullName.trim()) newErrors.fullName = "Full name required";
        if (!formData.email.match(/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/)) newErrors.email = "Invalid comm-link format";
        if (formData.phone.length < 10) newErrors.phone = "Phone must be 10+ digits";
        if (formData.password.length < 6) newErrors.password = "Minimum 6 characters";
        if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = "Access codes mismatch";
        return newErrors;
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        const validationErrors = validate();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        try {
            const result = await register({
                username: formData.fullName.split(' ')[0] + Math.floor(Math.random() * 1000),
                fullName: formData.fullName,
                email: formData.email,
                password: formData.password,
                phone: formData.phone,
                role: formData.role
            });

            if (result.success) {
                navigate(formData.role === 'student' ? '/participant/results' : '/admin/dashboard');
            } else {
                setErrors({ general: result.message });
            }
        } catch (err) {
            setErrors({ general: 'Failed to establish connection' });
        }
    };

    return (
        <div className="d-flex align-items-center justify-content-center min-vh-100 position-relative px-3 py-5 overflow-hidden auth-bg">
            <div className="glass-panel p-5 animate-fade-in auth-card-wide">
                <div className="mb-5 text-center">
                    <div className="register-logo mb-4" style={{ background: 'rgba(191, 122, 255, 0.05)', border: '1px solid rgba(191, 122, 255, 0.1)' }}>
                        <FiUserPlus size={48} className="icon-glow" style={{ color: 'var(--accent-primary)', filter: 'drop-shadow(0 0 10px var(--accent-glow))' }} />
                    </div>
                    <Badge bg="transparent" className="border border-primary border-opacity-20 text-primary mb-3 px-3 py-2 text-uppercase ls-2 fw-bold" style={{ borderColor: 'rgba(191, 122, 255, 0.2) !important', color: 'var(--accent-primary) !important' }}>
                        Agent Enrollment
                    </Badge>
                    <h1 className="fw-bold text-white mb-2 tracking-tight">Initialize <span className="text-gradient">Protocol</span></h1>
                    <p className="text-muted small ls-1">Create your tactical identity</p>
                </div>

                <Form onSubmit={handleRegister}>
                    <Row className="g-4">
                        <Col md={12}>
                            <Form.Group>
                                <Form.Label className="auth-label">FULL IDENTITY (NAME)</Form.Label>
                                <div className="glass-input-wrapper">
                                    <FiUser className="input-icon" />
                                    <Form.Control
                                        type="text"
                                        name="fullName"
                                        placeholder="Enter your full name"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        className={`glass-input shadow-none ${errors.fullName ? 'is-invalid' : ''}`}
                                    />
                                </div>
                                {errors.fullName && <small className="text-danger-custom mt-1 d-block">{errors.fullName}</small>}
                            </Form.Group>
                        </Col>

                        <Col md={6}>
                            <Form.Group>
                                <Form.Label className="auth-label">COMM-LINK (EMAIL)</Form.Label>
                                <div className="glass-input-wrapper">
                                    <FiMail className="input-icon" />
                                    <Form.Control
                                        type="email"
                                        name="email"
                                        placeholder="agent@example.com"
                                        value={formData.email}
                                        onChange={handleChange}
                                        className={`glass-input shadow-none ${errors.email ? 'is-invalid' : ''}`}
                                    />
                                </div>
                                {errors.email && <small className="text-danger-custom mt-1 d-block">{errors.email}</small>}
                            </Form.Group>
                        </Col>

                        <Col md={6}>
                            <Form.Group>
                                <Form.Label className="auth-label">SECURE LINE (PHONE)</Form.Label>
                                <div className="glass-input-wrapper">
                                    <FiPhone className="input-icon" />
                                    <Form.Control
                                        type="text"
                                        name="phone"
                                        placeholder="+1 234 567 890"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        className={`glass-input shadow-none ${errors.phone ? 'is-invalid' : ''}`}
                                    />
                                </div>
                                {errors.phone && <small className="text-danger-custom mt-1 d-block">{errors.phone}</small>}
                            </Form.Group>
                        </Col>

                        <Col md={12}>
                            <Form.Group>
                                <Form.Label className="auth-label">DIVISION ASSIGNMENT (ROLE)</Form.Label>
                                <Form.Select
                                    name="role"
                                    value={formData.role}
                                    onChange={handleChange}
                                    className="glass-input shadow-none"
                                >
                                    <option value="student">Student / Participant Agent</option>
                                    <option value="coordinator">Operational Coordinator</option>
                                    <option value="admin">System Administrator</option>
                                </Form.Select>
                            </Form.Group>
                        </Col>

                        <Col md={6}>
                            <Form.Group>
                                <Form.Label className="auth-label">ACCESS CODE (PASSWORD)</Form.Label>
                                <div className="glass-input-wrapper">
                                    <FiLock className="input-icon" />
                                    <Form.Control
                                        type="password"
                                        name="password"
                                        placeholder="••••••••"
                                        value={formData.password}
                                        onChange={handleChange}
                                        className={`glass-input shadow-none ${errors.password ? 'is-invalid' : ''}`}
                                    />
                                </div>
                                {errors.password && <small className="text-danger-custom mt-1 d-block">{errors.password}</small>}
                            </Form.Group>
                        </Col>

                        <Col md={6}>
                            <Form.Group>
                                <Form.Label className="auth-label">REPEAT ACCESS CODE</Form.Label>
                                <div className="glass-input-wrapper">
                                    <FiLock className="input-icon" />
                                    <Form.Control
                                        type="password"
                                        name="confirmPassword"
                                        placeholder="••••••••"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        className={`glass-input shadow-none ${errors.confirmPassword ? 'is-invalid' : ''}`}
                                    />
                                </div>
                                {errors.confirmPassword && <small className="text-danger-custom mt-1 d-block">{errors.confirmPassword}</small>}
                            </Form.Group>
                        </Col>
                    </Row>

                    {errors.general && (
                        <div className="error-box p-3 my-4 rounded-3 text-center animate-pulse">
                            <FiZap className="me-2" /> {errors.general}
                        </div>
                    )}

                    <Button type="submit" className="btn-primary w-100 py-3 mt-4 fw-bold ls-1 d-flex align-items-center justify-content-center gap-3 fs-5 shadow-glow transition-300">
                        CONFIRM ENROLLMENT <FiArrowRight />
                    </Button>
                </Form>

                <div className="mt-5 text-center">
                    <p className="text-muted small ls-1">
                        ALREADY ENROLLED? <Link to="/login" className="fw-bold text-primary text-decoration-none ms-2">SECURE SIGN-IN</Link>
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
                .auth-card-wide { max-width: 650px; width: 100%; z-index: 10; border: 1px solid rgba(191, 122, 255, 0.1) !important; box-shadow: 0 20px 50px rgba(0,0,0,0.8); }
                .register-logo { display: inline-flex; p: 20px; border-radius: 20px; }
                .icon-glow { filter: drop-shadow(0 0 10px var(--accent-glow)); }
                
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
                
                select option { background-color: #050508 !important; color: #fff !important; }
            `}} />
        </div>
    );
};

export default RegisterPage;
