import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Button, Badge, Spinner, Alert } from 'react-bootstrap';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { FiCalendar, FiMapPin, FiClock, FiCheckCircle, FiArrowLeft, FiEdit, FiInfo, FiZap, FiUsers } from 'react-icons/fi';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const EventDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchEvent = async () => {
            try {
                setLoading(true);
                const { data } = await api.get(`/events/${id}`);
                if (data.success) {
                    setEvent(data.data);
                }
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to retrieve mission parameters.');
            } finally {
                setLoading(false);
            }
        };
        fetchEvent();
    }, [id]);

    if (loading) return (
        <Container className="text-center py-5">
            <Spinner animation="grow" style={{ color: 'var(--accent-primary)' }} />
            <p className="mt-4 text-muted fw-bold text-uppercase small ls-2">Decrypting event data...</p>
        </Container>
    );

    if (error) return (
        <Container className="py-5 text-center">
            <Alert variant="danger" className="glass-panel border-danger border-opacity-20 text-danger bg-danger bg-opacity-10 mb-4">{error}</Alert>
            <Button as={Link} to="/events" className="btn-primary px-4 border-0">
                <FiArrowLeft className="me-2" /> RETURN TO SECTOR
            </Button>
        </Container>
    );

    if (!event) return null;

    return (
        <Container className="py-4 animate-fade-in">
            <Link to="/events" className="text-muted fw-bold text-decoration-none mb-4 d-inline-flex align-items-center hover-primary transition-all ls-1 small">
                <FiArrowLeft className="me-2" /> BACK TO RADAR
            </Link>

            <div className="glass-panel overflow-hidden border-0 shadow-2xl">
                <div
                    style={{
                        height: '450px',
                        background: event.image || 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center'
                    }}
                    className="d-flex align-items-end p-5 position-relative"
                >
                    <div className="position-absolute top-0 start-0 w-100 h-100 header-gradient"></div>
                    <div className="position-relative z-1 w-100">
                        <Row className="align-items-end">
                            <Col md={8}>
                                <Badge bg="transparent" className="py-2 px-3 mb-3 text-uppercase ls-2 shadow-lg border" style={{ borderColor: 'var(--accent-primary)', color: 'var(--accent-primary)' }}>{event.category}</Badge>
                                <h1 className="fw-bold display-3 text-white mb-2">{event.title}</h1>
                                <p className="text-white-50 lead mb-0">Operational Sector: {event.department?.name || 'Grand Arena'}</p>
                            </Col>
                            <Col md={4} className="text-md-end mt-4 mt-md-0">
                                <div className="glass-panel d-inline-block px-4 py-3 border-opacity-10" style={{ borderColor: 'rgba(191, 122, 255, 0.1)' }}>
                                    <div className="small text-muted text-uppercase ls-1">Status</div>
                                    <div className="fw-bold" style={{ color: 'var(--accent-secondary)' }}><FiZap className="me-1" /> ACTIVE MISSION</div>
                                </div>
                            </Col>
                        </Row>
                    </div>
                </div>

                <div className="p-4 p-md-5 bg-black bg-opacity-40">
                    <Row className="g-5">
                        <Col lg={8}>
                            <div className="mb-5">
                                <h4 className="fw-bold text-white mb-3 d-flex align-items-center gap-2">
                                    <FiInfo className="text-primary" /> MISSION BRIEFING
                                </h4>
                                <p className="text-muted-custom lead mb-0 lh-lg">{event.description}</p>
                            </div>

                            <h5 className="fw-bold text-white mb-4 ls-1">OPERATIONAL PROTOCOLS</h5>
                            <div className="glass-panel border-white border-opacity-5 p-4 bg-white bg-opacity-5">
                                <ul className="list-unstyled mb-0">
                                    {event.rules && typeof event.rules === 'string' ? (
                                        <li className="mb-3 d-flex align-items-start">
                                            <FiCheckCircle className="text-primary me-3 mt-1 flex-shrink-0" size={18} />
                                            <span className="text-muted-custom fw-medium">{event.rules}</span>
                                        </li>
                                    ) : (
                                        Array.isArray(event.rules) && event.rules.map((rule, idx) => (
                                            <li key={idx} className="mb-3 d-flex align-items-start">
                                                <FiCheckCircle className="text-primary me-3 mt-1 flex-shrink-0" size={18} />
                                                <span className="text-muted-custom fw-medium">{rule}</span>
                                            </li>
                                        ))
                                    )}
                                </ul>
                            </div>
                        </Col>

                        <Col lg={4}>
                            <div className="glass-panel p-4 border-white border-opacity-10 sticky-top" style={{ top: '100px' }}>
                                <h5 className="fw-bold text-white mb-4 pb-2 border-bottom border-white border-opacity-5 ls-1">LOGISTICS</h5>

                                <div className="logistic-item mb-4">
                                    <div className="icon-box me-3" style={{ background: 'rgba(191, 122, 255, 0.1)', color: 'var(--accent-primary)' }}>
                                        <FiCalendar size={20} />
                                    </div>
                                    <div>
                                        <div className="label">DEPLOYMENT DATE</div>
                                        <div className="value">{event.date}</div>
                                    </div>
                                </div>

                                <div className="logistic-item mb-4">
                                    <div className="icon-box me-3" style={{ background: 'rgba(191, 122, 255, 0.1)', color: 'var(--accent-primary)' }}>
                                        <FiClock size={20} />
                                    </div>
                                    <div>
                                        <div className="label">COMMENCE TIME</div>
                                        <div className="value">{event.time}</div>
                                    </div>
                                </div>

                                <div className="logistic-item mb-5">
                                    <div className="icon-box me-3" style={{ background: 'rgba(191, 122, 255, 0.1)', color: 'var(--accent-primary)' }}>
                                        <FiMapPin size={20} />
                                    </div>
                                    <div>
                                        <div className="label">TACTICAL VENUE</div>
                                        <div className="value">{event.location}</div>
                                    </div>
                                </div>

                                <Button className="btn-primary w-100 fw-bold py-3 shadow-lg border-0 mb-3 fs-5">
                                    ENGAGE NOW
                                </Button>

                                {(user?.role === 'admin' || user?.role === 'coordinator') && (
                                    <Button
                                        as={Link}
                                        to={`/admin/groups?eventId=${id}`}
                                        variant="outline-primary"
                                        className="w-100 fw-bold py-3 border-opacity-25"
                                    >
                                        <FiUsers className="me-2" /> MANAGE SQUADS
                                    </Button>
                                )}

                                <div className="mt-4 pt-4 border-top border-white border-opacity-5">
                                    <div className="d-flex justify-content-between mb-2">
                                        <span className="text-muted small">Max Squads:</span>
                                        <span className="text-white small fw-bold">{event.maxGroupsAllowed || 'Unlimited'}</span>
                                    </div>
                                    <div className="d-flex justify-content-between">
                                        <span className="text-muted small">Squad Capacity:</span>
                                        <span className="text-white small fw-bold">{event.groupMinParticipants}-{event.groupMaxParticipants} Agents</span>
                                    </div>
                                </div>
                            </div>
                        </Col>
                    </Row>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .header-gradient { background: linear-gradient(0deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 100%); }
                .text-shadow { text-shadow: 0 2px 10px rgba(0,0,0,0.5); }
                .ls-1 { letter-spacing: 1px; }
                .ls-2 { letter-spacing: 2px; }
                .text-muted-custom { color: var(--text-muted); }
                
                .logistic-item { display: flex; align-items: flex-start; }
                .icon-box { p: 10px; border-radius: 10px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; }
                .logistic-item .label { font-size: 0.7rem; font-weight: 800; color: var(--text-dim); letter-spacing: 1px; }
                .logistic-item .value { font-weight: 700; color: #ffffff; font-size: 1.1rem; }
                
                .shadow-2xl { box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5); }
                .hover-primary:hover { color: var(--accent-primary) !important; transform: translateX(-4px); }
            `}} />
        </Container>
    );
};

export default EventDetail;
