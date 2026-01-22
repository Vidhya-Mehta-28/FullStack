import React, { useState, useEffect } from 'react';
import { Row, Col, Card, ProgressBar, Badge, Spinner, Alert } from 'react-bootstrap';
import { FiUsers, FiCalendar, FiBriefcase, FiAward, FiActivity, FiTrendingUp, FiArrowRight, FiCheckCircle, FiClock, FiSettings, FiServer } from 'react-icons/fi';
import api from '../utils/api';
import { Link } from 'react-router-dom';

const StatCard = ({ title, count, icon, color, trend }) => (
    <Card className="glass-card h-100 border-0 border-opacity-10 overflow-hidden animate-fade-in stat-card-hover" style={{ borderColor: color }}>
        <Card.Body className="p-4">
            <div className="d-flex justify-content-between align-items-start mb-4">
                <div className={`p-3 rounded-4 shadow-sm`} style={{ backgroundColor: `${color}15`, color: color, boxShadow: `0 0 20px ${color}30` }}>
                    {icon}
                </div>
                {trend && (
                    <Badge bg="transparent" className="border px-2 py-1" style={{ borderColor: 'rgba(16, 185, 129, 0.3)', color: '#10b981' }}>
                        <FiTrendingUp className="me-1" /> {trend}
                    </Badge>
                )}
            </div>
            <div>
                <h6 className="text-white opacity-50 mb-2 fw-semibold text-uppercase small ls-1">{title}</h6>
                <div className="d-flex align-items-baseline gap-2">
                    <h2 className="fw-bold mb-0 text-white" style={{ fontSize: '2.5rem' }}>{count}</h2>
                    <span className="text-white opacity-50 small">Units</span>
                </div>
            </div>
        </Card.Body>
        <div style={{ height: '4px', background: `linear-gradient(90deg, ${color}00, ${color}80, ${color}00)` }}></div>
    </Card>
);

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        participants: 0,
        events: 0,
        institutes: 0,
        winners: 0
    });
    const [recent, setRecent] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [statsRes, recentRes] = await Promise.all([
                api.get('/dashboard/stats'),
                api.get('/dashboard/recent')
            ]);

            if (statsRes.data.success) {
                setStats(statsRes.data.data);
            }
            if (recentRes.data.success) {
                setRecent(recentRes.data.data);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    if (loading) return (
        <div className="text-center py-5 min-vh-100 d-flex flex-column align-items-center justify-content-center">
            <div className="loader-box p-5 rounded-circle glass-panel border-opacity-10">
                <Spinner animation="grow" variant="primary" style={{ width: '4rem', height: '4rem' }} />
            </div>
            <p className="mt-4 text-white opacity-75 fw-bold text-uppercase ls-2 animate-pulse">Synchronizing Command Console...</p>
        </div>
    );

    if (error) return (
        <div className="mt-5 max-w-lg mx-auto">
            <Alert variant="danger" className="glass-panel border-danger border-opacity-20 text-danger bg-danger bg-opacity-5 animate-slide-up">
                <div className="d-flex align-items-center gap-3">
                    <FiActivity size={24} />
                    <div>
                        <h6 className="fw-bold mb-0">System Error</h6>
                        <small>{error}</small>
                    </div>
                </div>
            </Alert>
        </div>
    );

    return (
        <div className="animate-fade-in py-4">
            <div className="mb-5 d-flex justify-content-between align-items-end flex-wrap gap-4">
                <div>
                    <Badge bg="transparent" className="border border-primary border-opacity-20 text-primary mb-3 px-3 py-2 text-uppercase ls-2 fw-bold">
                        Command Overview
                    </Badge>
                    <h1 className="fw-bold display-4 mb-2 text-white ls-tight">Operational <span className="text-gradient">Intelligence</span></h1>
                    <p className="text-white opacity-75 mb-0 max-w-md">Real-time status of all mission-critical systems and field operations.</p>
                </div>
                <div className="text-end glass-panel px-4 py-3 border-opacity-5 shadow-sm">
                    <div className="d-flex align-items-center justify-content-end gap-3 mb-1">
                        <span className="status-indicator online"></span>
                        <h6 className="fw-black text-white mb-0 ls-1">{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase()}</h6>
                    </div>
                    <small className="text-primary fw-bold ls-2">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} SECURED</small>
                </div>
            </div>

            <Row className="g-4 mb-5">
                <Col md={3}>
                    <StatCard title="Active Agents" count={stats.participants} icon={<FiUsers size={24} />} color="#bf7aff" trend="+12.4%" />
                </Col>
                <Col md={3}>
                    <StatCard title="Deployments" count={stats.events} icon={<FiCalendar size={24} />} color="#00f2ff" />
                </Col>
                <Col md={3}>
                    <StatCard title="Force Nodes" count={stats.institutes} icon={<FiBriefcase size={24} />} color="#bf7aff" trend="STABLE" />
                </Col>
                <Col md={3}>
                    <StatCard title="Decorations" count={stats.winners} icon={<FiAward size={24} />} color="#00f2ff" trend="+3.1%" />
                </Col>
            </Row>

            <Row className="g-4">
                <Col lg={8}>
                    <Card className="glass-panel border-opacity-5 h-100 shadow-2xl overflow-hidden">
                        <div className="p-4 border-bottom border-white border-opacity-5 bg-white bg-opacity-5 d-flex justify-content-between align-items-center">
                            <h5 className="mb-0 fw-bold text-white d-flex align-items-center gap-3">
                                <div className="p-2 bg-primary bg-opacity-10 rounded-2">
                                    <FiActivity className="text-primary" />
                                </div>
                                Recent Activations
                            </h5>
                            <Link to="/admin/participants" className="btn btn-primary-soft btn-sm px-3 fw-bold ls-1">
                                FULL LOG <FiArrowRight className="ms-1" />
                            </Link>
                        </div>
                        <Card.Body className="p-0">
                            <div className="table-responsive">
                                <table className="table table-dark-custom table-hover mb-0">
                                    <thead>
                                        <tr>
                                            <th className="ps-4 py-3 text-white opacity-50 ls-1 small fw-bold">AGENT IDENTIFIER</th>
                                            <th className="py-3 text-white opacity-50 ls-1 small fw-bold">NODE</th>
                                            <th className="py-3 text-white opacity-50 ls-1 small fw-bold">TIMESTAMP</th>
                                            <th className="pe-4 py-3 text-end text-white opacity-50 ls-1 small fw-bold">STATUS</th>
                                        </tr>
                                    </thead>
                                    <tbody className="border-top-0">
                                        {recent.length > 0 ? recent.map((reg) => (
                                            <tr key={reg._id} className="align-middle border-bottom border-white border-opacity-5">
                                                <td className="ps-4 py-3">
                                                    <div className="d-flex align-items-center gap-3">
                                                        <div className="avatar-sm bg-indigo-soft text-primary fw-bold">
                                                            {(reg.fullName || reg.name || 'A').charAt(0)}
                                                        </div>
                                                        <div className="fw-bold text-white">{reg.fullName || reg.name || 'Unknown Agent'}</div>
                                                    </div>
                                                </td>
                                                <td className="text-muted">{reg.institute?.name || 'FIELD UNITS'}</td>
                                                <td className="text-muted small">
                                                    <div className="d-flex align-items-center gap-2">
                                                        <FiClock className="text-primary-soft" />
                                                        {new Date(reg.createdAt).toLocaleDateString()}
                                                    </div>
                                                </td>
                                                <td className="pe-4 py-3 text-end">
                                                    <Badge bg="transparent" className="border border-success border-opacity-30 text-success px-3 py-1 rounded-pill small fw-bold ls-1 shadow-sm">ACTIVE</Badge>
                                                </td>
                                            </tr>
                                        )) : (
                                            <tr>
                                                <td colSpan="4" className="text-center py-5 text-muted fw-medium ls-1">SCANNING FOR NEW DATA...</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
                <Col lg={4}>
                    <Card className="glass-panel border-opacity-5 h-100 shadow-2xl">
                        <div className="p-4 border-bottom border-white border-opacity-5 bg-white bg-opacity-5">
                            <h5 className="mb-0 fw-bold text-white d-flex align-items-center gap-3">
                                <div className="p-2 bg-warning bg-opacity-10 rounded-2">
                                    <FiServer className="text-warning animate-pulse" />
                                </div>
                                Kernel Health
                            </h5>
                        </div>
                        <Card.Body className="p-4">
                            <div className="text-center mb-5 mt-2">
                                <div className="health-ring-container mb-3">
                                    <div className="health-ring"></div>
                                    <FiCheckCircle size={48} className="text-success position-relative z-index-10 icon-glow-success" />
                                </div>
                                <h4 className="fw-black mb-1 text-white ls-1">OPTIMIZED</h4>
                                <p className="text-white opacity-50 small ls-1 fw-bold">ALL SYSTEMS NOMINAL</p>
                            </div>

                            {[
                                { label: 'CPU RESOURCES', val: 18, color: '#bf7aff' },
                                { label: 'MEMORY LOAD', val: 42, color: '#00f2ff' },
                                { label: 'NET BANDWIDTH', val: 65, color: '#bf7aff' }
                            ].map((stat, i) => (
                                <div key={i} className="mb-4">
                                    <div className="d-flex justify-content-between small mb-2">
                                        <span className="text-white opacity-75 fw-bold ls-1">{stat.label}</span>
                                        <span className="text-white fw-bold">{stat.val}%</span>
                                    </div>
                                    <div className="progress-track">
                                        <div className="progress-fill" style={{ width: `${stat.val}%`, background: stat.color, boxShadow: `0 0 15px ${stat.color}40` }}></div>
                                    </div>
                                </div>
                            ))}

                            <div className="mt-4 p-3 rounded-4 bg-primary bg-opacity-5 border border-primary border-opacity-10">
                                <div className="d-flex align-items-center gap-3">
                                    <div className="p-2 bg-primary rounded-circle shadow-glow">
                                        <FiSettings className="text-white small animate-spin-slow" />
                                    </div>
                                    <p className="text-white opacity-75 small mb-0 fw-bold ls-tight">
                                        Maintenance cycle <span className="text-white">DELTA-7</span> scheduled.
                                    </p>
                                </div>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <style dangerouslySetInnerHTML={{
                __html: `
                .ls-tight { letter-spacing: -0.015em; }
                .fw-black { font-weight: 900; }
                .stat-card-hover { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
                .stat-card-hover:hover { transform: translateY(-5px); border-opacity: 0.2; }
                
                .status-indicator { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
                .status-indicator.online { background: #10b981; box-shadow: 0 0 10px #10b981; animation: pulse-green 2s infinite; }
                
                @keyframes pulse-green {
                    0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7); }
                    70% { transform: scale(1); box-shadow: 0 0 0 10px rgba(16, 185, 129, 0); }
                    100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
                }

                .avatar-sm { width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 0.8rem; }
                .bg-indigo-soft { background: rgba(191, 122, 255, 0.1); }
                
                .health-ring-container { position: relative; width: 100px; height: 100px; margin: 0 auto; display: flex; align-items: center; justify-content: center; }
                .health-ring { position: absolute; width: 100%; height: 100%; border: 4px solid rgba(0, 242, 255, 0.1); border-top-color: var(--accent-secondary); border-radius: 50%; animation: spin-slow 3s linear infinite; }
                .icon-glow-success { filter: drop-shadow(0 0 15px rgba(0, 242, 255, 0.5)); }
                
                .progress-track { height: 6px; width: 100%; background: rgba(255, 255, 255, 0.05); border-radius: 10px; overflow: hidden; }
                .progress-fill { height: 100%; border-radius: 10px; transition: width 1s ease-out; }
                
                .btn-primary-soft { background: rgba(191, 122, 255, 0.1); color: var(--accent-primary); border: 1px solid rgba(191, 122, 255, 0.2); }
                .btn-primary-soft:hover { background: var(--accent-primary); color: #000; transform: translateY(-2px); }
                
                .shadow-glow { box-shadow: 0 0 15px var(--accent-glow); }
                @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}} />
        </div>
    );
};

export default AdminDashboard;
