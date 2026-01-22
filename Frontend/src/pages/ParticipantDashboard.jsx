import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Button, Spinner, Alert, Badge } from 'react-bootstrap';
import { FiCalendar, FiClock, FiAward, FiUsers, FiMapPin, FiTrendingUp, FiArrowRight, FiZap } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const ParticipantDashboard = () => {
    const { user } = useAuth();
    const [myRegistrations, setMyRegistrations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchMyRegistrations();
    }, []);

    const fetchMyRegistrations = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/participants');
            if (data.success) {
                const participants = data.data.participants || data.data;
                const myParticipations = participants.filter(p => p.email === user?.email);
                setMyRegistrations(myParticipations);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch personal registrations');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="animate-fade-in py-4">
            <div className="mb-5 d-flex align-items-center justify-content-between flex-wrap gap-4">
                <div>
                    <Badge bg="transparent" className="border border-opacity-20 mb-3 px-3 py-2 text-uppercase ls-2 fw-bold" style={{ color: 'var(--accent-secondary)', borderColor: 'var(--accent-secondary)' }}>
                        Agent Portal
                    </Badge>
                    <h1 className="fw-bold display-4 mb-2 text-white ls-tight">Welcome, <span className="text-gradient">{user?.username || 'Agent'}</span></h1>
                    <p className="text-white opacity-75 mb-0 max-w-md">Your operational dossier and active deployment schedule.</p>
                </div>
                <Button
                    as={Link}
                    to="/participant/events"
                    className="btn-primary d-flex align-items-center gap-3 px-4 py-3 shadow-glow transition-300 rounded-4"
                >
                    BROWSE MISSIONS <FiArrowRight size={20} />
                </Button>
            </div>

            {loading ? (
                <div className="text-center py-5 min-vh-50 d-flex flex-column align-items-center justify-content-center">
                    <div className="loader-ring p-4 mb-4" style={{ borderColor: 'rgba(191, 122, 255, 0.1)', borderTopColor: 'var(--accent-primary)' }}>
                        <Spinner animation="grow" style={{ color: 'var(--accent-primary)' }} />
                    </div>
                    <p className="text-white opacity-50 fw-bold text-uppercase ls-2 animate-pulse small">Decrypting Registry...</p>
                </div>
            ) : error ? (
                <Alert variant="danger" className="glass-panel border-danger border-opacity-10 text-danger bg-danger bg-opacity-5 animate-slide-up">
                    <div className="d-flex align-items-center gap-3">
                        <FiZap />
                        <span>{error}</span>
                    </div>
                </Alert>
            ) : (
                <Row className="g-5">
                    <Col lg={8}>
                        <div className="d-flex align-items-center gap-3 mb-5">
                            <div className="p-2 bg-primary bg-opacity-10 rounded-3" style={{ background: 'rgba(191, 122, 255, 0.1)' }}>
                                <FiCalendar style={{ color: 'var(--accent-primary)' }} size={24} />
                            </div>
                            <h3 className="fw-bold text-white mb-0 ls-tight">Active Deployments</h3>
                        </div>

                        {myRegistrations.length > 0 ? (
                            <div className="space-y-4">
                                {myRegistrations.map((registration, index) => (
                                    <Card key={index} className="glass-panel border-opacity-10 mb-4 animate-slide-up overflow-hidden" style={{ animationDelay: `${index * 0.1}s` }}>
                                        <div className="p-4">
                                            <Row className="align-items-center">
                                                <Col md={8}>
                                                    <div className="d-flex align-items-center gap-3 mb-3">
                                                        <Badge bg="transparent" className="border px-3 py-2 rounded-pill small fw-bold" style={{ borderColor: 'var(--accent-primary)', color: 'var(--accent-primary)' }}>
                                                            {registration.group?.event?.category?.toUpperCase() || 'CLASSIFIED'}
                                                        </Badge>
                                                        {registration.isGroupLeader && (
                                                            <Badge bg="transparent" className="border px-3 py-2 rounded-pill small fw-bold" style={{ borderColor: 'var(--accent-secondary)', color: 'var(--accent-secondary)' }}>
                                                                TEAM LEAD
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <h4 className="fw-bold text-white mb-4">
                                                        {registration.group?.event?.title || 'Unknown Protocol'}
                                                    </h4>

                                                    <Row className="g-3">
                                                        <Col sm={6}>
                                                            <div className="d-flex align-items-center gap-3 text-muted small">
                                                                <div className="p-2 rounded-circle bg-white bg-opacity-5">
                                                                    <FiUsers className="text-primary" />
                                                                </div>
                                                                <div>
                                                                    <div className="fw-bold text-uppercase ls-1 x-small opacity-50">Team Unit</div>
                                                                    <div className="text-white fw-bold">{registration.group?.name}</div>
                                                                </div>
                                                            </div>
                                                        </Col>
                                                        <Col sm={6}>
                                                            <div className="d-flex align-items-center gap-3 text-muted small">
                                                                <div className="p-2 rounded-circle bg-white bg-opacity-5">
                                                                    <FiClock className="text-primary" />
                                                                </div>
                                                                <div>
                                                                    <div className="fw-bold text-uppercase ls-1 x-small opacity-50">Deployment Date</div>
                                                                    <div className="text-white fw-bold">
                                                                        {registration.group?.event?.date ?
                                                                            new Date(registration.group.event.date).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }) :
                                                                            'TBA'}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </Col>
                                                    </Row>
                                                </Col>
                                                <Col md={4} className="text-md-end mt-4 mt-md-0">
                                                    <div className="p-3 rounded-4 bg-white bg-opacity-5 border border-white border-opacity-5 d-inline-block">
                                                        {registration.group?.isPaymentDone ? (
                                                            <div className="text-success fw-bold d-flex align-items-center gap-2 px-2">
                                                                <span className="status-dot bg-success"></span> MISSION CONFIRMED
                                                            </div>
                                                        ) : (
                                                            <div className="text-warning fw-bold d-flex align-items-center gap-2 px-2">
                                                                <span className="status-dot bg-warning"></span> CLEARANCE PENDING
                                                            </div>
                                                        )}
                                                    </div>
                                                </Col>
                                            </Row>
                                        </div>
                                        <div style={{ height: '4px', background: 'linear-gradient(90deg, transparent, var(--accent-glow), transparent)' }}></div>
                                    </Card>
                                ))}
                            </div>
                        ) : (
                            <Card className="glass-panel border-opacity-10 text-center py-5 shadow-2xl">
                                <Card.Body className="py-5">
                                    <div className="mb-4 p-4 d-inline-block rounded-circle bg-primary bg-opacity-5 border border-primary border-opacity-10">
                                        <FiCalendar size={60} className="text-white opacity-25 icon-glow" />
                                    </div>
                                    <h4 className="text-white fw-black mb-3 ls-1">NO ACTIVE MISSIONS</h4>
                                    <p className="text-white-50 mb-5 mx-auto max-w-sm">Your operational agenda is currently clear. Access the mission board to initiate enrollment.</p>
                                    <Button as={Link} to="/participant/events" className="btn-primary px-5 py-3 fw-bold ls-1 rounded-pill shadow-glow transition-300">
                                        OPEN MISSION BOARD
                                    </Button>
                                </Card.Body>
                            </Card>
                        )}
                    </Col>

                    <Col lg={4}>
                        <div className="d-flex align-items-center gap-3 mb-5">
                            <div className="p-2 bg-secondary bg-opacity-10 rounded-3">
                                <FiTrendingUp className="text-secondary" style={{ color: 'var(--accent-secondary)' }} size={24} />
                            </div>
                            <h3 className="fw-bold text-white mb-0 ls-tight">Operational Stats</h3>
                        </div>

                        <div className="space-y-4">
                            <Card className="glass-panel border-opacity-10 p-4 mb-4 shadow-xl stat-card-hover">
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <small className="text-white-50 fw-bold text-uppercase ls-2">Total Enrollments</small>
                                    <div className="p-2 bg-primary bg-opacity-10 rounded-3">
                                        <FiCalendar className="text-primary" size={20} />
                                    </div>
                                </div>
                                <div className="d-flex align-items-baseline gap-2">
                                    <h2 className="fw-black text-white mb-0 display-4 ls-tight">{myRegistrations.length}</h2>
                                    <span className="text-muted small fw-bold">UNITS</span>
                                </div>
                                <div className="mt-3 x-small text-success fw-bold ls-1">
                                    <FiTrendingUp className="me-1" /> OPTIONAL OPS CAPACITY
                                </div>
                            </Card>

                            <Card className="glass-panel border-opacity-10 p-4 mb-4 shadow-xl stat-card-hover">
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <small className="text-muted fw-bold text-uppercase ls-2">Leadership Posts</small>
                                    <div className="p-2 bg-secondary bg-opacity-10 rounded-3">
                                        <FiUsers className="text-secondary" style={{ color: 'var(--accent-secondary)' }} size={20} />
                                    </div>
                                </div>
                                <div className="d-flex align-items-baseline gap-2">
                                    <h2 className="fw-black text-white mb-0 display-4 ls-tight">
                                        {myRegistrations.filter(r => r.isGroupLeader).length}
                                    </h2>
                                    <span className="text-muted small fw-bold">UNITS</span>
                                </div>
                                <div className="mt-3 x-small text-secondary fw-bold ls-1">
                                    <FiAward className="me-1" /> COMMAND EXPERIENCE GAINED
                                </div>
                            </Card>

                            <Card className="glass-panel border-opacity-20 p-4 overflow-hidden position-relative shadow-2xl hall-of-fame-card">
                                <div className="position-relative" style={{ zIndex: 10 }}>
                                    <h5 className="text-white fw-black mb-3 d-flex align-items-center gap-3">
                                        <FiAward className="text-warning icon-glow-gold" /> HALL OF FAME
                                    </h5>
                                    <p className="text-muted small mb-4 ls-1">Monitor the global performance metrics of top-tier agents.</p>
                                    <Button as={Link} to="/winners" className="btn-outline-primary w-100 border-2 py-3 fw-bold ls-1 transition-300">
                                        GLOBAL RANKINGS
                                    </Button>
                                </div>
                                <FiAward className="position-absolute fame-icon-bg" />
                            </Card>
                        </div>
                    </Col>
                </Row>
            )}

            <style dangerouslySetInnerHTML={{
                __html: `
                .ls-tight { letter-spacing: -0.015em; }
                .fw-black { font-weight: 900; }
                .x-small { font-size: 0.65rem; }
                .max-w-md { max-width: 450px; }
                .max-w-sm { max-width: 350px; }
                
                .shadow-glow { box-shadow: 0 0 20px var(--accent-glow); }
                .transition-300 { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
                .transition-300:hover { transform: translateY(-3px); }
                
                .stat-card-hover { transition: all 0.3s ease; }
                .stat-card-hover:hover { border-color: var(--accent-primary); transform: scale(1.02); }
                
                .status-dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; }
                .status-dot.bg-success { background: var(--accent-secondary); box-shadow: 0 0 10px var(--neon-cyan-glow); }
                .status-dot.bg-warning { background: #fbbf24; box-shadow: 0 0 10px rgba(251, 191, 36, 0.5); }
                
                .hall-of-fame-card { background: linear-gradient(135deg, rgba(191, 122, 255, 0.1) 0%, rgba(0, 242, 255, 0.05) 100%); }
                .fame-icon-bg { right: -30px; bottom: -30px; font-size: 160px; opacity: 0.05; color: var(--accent-secondary); transform: rotate(-15deg); }
                .icon-glow-gold { filter: drop-shadow(0 0 8px var(--accent-glow)); }
                
                .loader-ring { border: 4px solid rgba(191, 122, 255, 0.1); border-top-color: var(--accent-primary); border-radius: 50%; animation: spin 2s linear infinite; }
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}} />
        </div>
    );
};

export default ParticipantDashboard;
