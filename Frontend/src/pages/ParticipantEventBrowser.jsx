import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Spinner, Alert, Modal, Form } from 'react-bootstrap';
import { FiCalendar, FiMapPin, FiClock, FiUsers, FiUserPlus, FiTarget, FiZap, FiArrowLeft } from 'react-icons/fi';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const ParticipantEventBrowser = () => {
    const { user } = useAuth();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [registrationType, setRegistrationType] = useState('new'); // 'new' or 'existing'
    const [groups, setGroups] = useState([]);
    const [institutes, setInstitutes] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [formData, setFormData] = useState({
        groupName: '',
        groupId: '',
        fullName: '',
        phone: '',
        email: user?.email || '',
        institute: '',
        department: '',
        isGroupLeader: false
    });
    const [formErrors, setFormErrors] = useState({});

    useEffect(() => {
        fetchEvents();
        fetchInstitutes();
    }, []);

    const fetchEvents = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/events');
            if (data.success) {
                setEvents(data.data.events || data.data);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to detect active event signals.');
        } finally {
            setLoading(false);
        }
    };

    const fetchInstitutes = async () => {
        try {
            const { data } = await api.get('/institutes');
            if (data.success) {
                setInstitutes(data.data.institutes || data.data);
            }
        } catch (err) {
            console.error('Failed to sync institute grid');
        }
    };

    const handleInstituteChange = async (instId) => {
        setFormData({ ...formData, institute: instId, department: '' });
        if (instId) {
            try {
                const { data } = await api.get(`/institutes/${instId}/departments`);
                if (data.success) {
                    setDepartments(data.data);
                }
            } catch (err) {
                console.error('Failed to fetch division protocols');
            }
        } else {
            setDepartments([]);
        }
    };

    const handleRegisterClick = async (event) => {
        setSelectedEvent(event);
        setFormData({
            ...formData,
            fullName: user?.username || '',
            email: user?.email || ''
        });

        // Fetch existing groups for this event
        try {
            const { data } = await api.get(`/events/${event._id}/groups`);
            if (data.success) {
                setGroups(data.data);
            }
        } catch (err) {
            console.error('Failed to fetch tactical squads');
        }

        setShowModal(true);
    };

    const handleSubmit = async () => {
        const errors = {};
        if (!formData.fullName.trim()) errors.fullName = 'Agent name required';
        if (!formData.phone.trim()) errors.phone = 'Contact number required';
        if (!formData.email.trim()) errors.email = 'Comm link required';
        if (!formData.institute) errors.institute = 'Deployment base required';
        if (!formData.department) errors.department = 'Division identifier required';

        if (registrationType === 'new' && !formData.groupName.trim()) {
            errors.groupName = 'Squad designation required';
        }
        if (registrationType === 'existing' && !formData.groupId) {
            errors.groupId = 'Tactical group selection required';
        }

        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }

        try {
            let groupId = formData.groupId;

            // Create new group if needed
            if (registrationType === 'new') {
                const groupRes = await api.post(`/events/${selectedEvent._id}/groups`, {
                    name: formData.groupName,
                    event: selectedEvent._id
                });
                if (groupRes.data.success) {
                    groupId = groupRes.data.data._id;
                }
            }

            // Add participant to group
            const participantRes = await api.post(`/groups/${groupId}/participants`, {
                fullName: formData.fullName,
                email: formData.email,
                phone: formData.phone,
                institute: formData.institute,
                department: formData.department,
                user: user?._id || user?.id,
                isGroupLeader: registrationType === 'new' ? true : formData.isGroupLeader
            });

            if (participantRes.data.success) {
                alert('Mission accepted! Deployment protocol confirmed.');
                setShowModal(false);
                setFormData({
                    groupName: '',
                    groupId: '',
                    fullName: '',
                    phone: '',
                    email: user?.email || '',
                    institute: '',
                    department: '',
                    isGroupLeader: false
                });
            }
        } catch (err) {
            setFormErrors({ general: err.response?.data?.message || 'Deployment protocol failed' });
        }
    };

    if (loading) return (
        <Container className="text-center py-5">
            <Spinner animation="grow" variant="primary" />
            <p className="mt-4 text-muted fw-bold text-uppercase small ls-2">Scanning event horizon...</p>
        </Container>
    );

    if (error) return <Alert variant="danger" className="glass-panel border-danger border-opacity-20 text-danger bg-danger bg-opacity-10 m-4">{error}</Alert>;

    return (
        <Container fluid className="py-2 animate-fade-in">
            <div className="mb-5">
                <Badge bg="transparent" className="border border-opacity-25 px-3 py-2 mb-3 rounded-pill text-uppercase fw-bold ls-1" style={{ color: 'var(--accent-primary)', borderColor: 'var(--accent-primary)' }}>
                    Mission Radar
                </Badge>
                <h1 className="fw-bold display-5 text-white mb-2">Available <span className="text-gradient">Operations</span></h1>
                <p className="text-muted mb-0 ls-1">Select an operational sector to begin your tactical deployment.</p>
            </div>

            <Row className="g-4">
                {events.length > 0 ? events.map(event => (
                    <Col key={event._id} md={6} lg={4}>
                        <Card className="glass-panel border-0 h-100 shadow-lg hover-lift">
                            <Card.Body className="p-4">
                                <div className="d-flex justify-content-between align-items-start mb-4">
                                    <Badge bg="transparent" className="px-3 py-2 text-uppercase ls-1 small border" style={{ borderColor: 'var(--accent-primary)', color: 'var(--accent-primary)' }}>{event.category}</Badge>
                                    <Badge bg="transparent" className="border border-white border-opacity-10 text-muted px-3 py-2 rounded-pill">
                                        <FiUsers className="me-1" /> {event.maxGroupsAllowed} Slots
                                    </Badge>
                                </div>
                                <h4 className="fw-bold text-white mb-3">{event.title}</h4>
                                <p className="text-muted-custom small mb-4 line-clamp-3">{event.description}</p>

                                <div className="logistic-grid mb-4">
                                    <div className="logistic-item-mini">
                                        <FiCalendar style={{ color: 'var(--accent-primary)' }} />
                                        <span>{new Date(event.date).toLocaleDateString()}</span>
                                    </div>
                                    <div className="logistic-item-mini">
                                        <FiClock style={{ color: 'var(--accent-primary)' }} />
                                        <span>{event.time}</span>
                                    </div>
                                    <div className="logistic-item-mini">
                                        <FiMapPin style={{ color: 'var(--accent-primary)' }} />
                                        <span>{event.location}</span>
                                    </div>
                                </div>

                                <Button
                                    className="btn-primary w-100 fw-bold py-3 border-0 mt-auto d-flex align-items-center justify-content-center gap-2"
                                    onClick={() => handleRegisterClick(event)}
                                >
                                    <FiUserPlus /> DEPLOY AGENT
                                </Button>
                            </Card.Body>
                        </Card>
                    </Col>
                )) : (
                    <Col>
                        <div className="glass-panel text-center py-5 border-white border-opacity-5">
                            <FiTarget size={48} className="text-muted mb-4 opacity-25" />
                            <h3 className="text-white-50">No Operations Detected</h3>
                            <p className="text-muted">The mission radar is currently clear. Stand by for future signals.</p>
                        </div>
                    </Col>
                )}
            </Row>

            {/* Registration Modal */}
            <Modal show={showModal} onHide={() => setShowModal(false)} centered size="lg" contentClassName="glass-modal">
                <Modal.Header closeButton className="border-bottom border-white border-opacity-10 px-4 py-3">
                    <Modal.Title className="fw-bold text-white h4 mb-0">Deployment: {selectedEvent?.title}</Modal.Title>
                </Modal.Header>
                <Modal.Body className="p-4">
                    <Form className="dark-form">
                        {/* Registration Type Selection */}
                        <div className="mb-4 p-4 rounded-4 bg-white bg-opacity-5 border border-white border-opacity-10">
                            <Form.Label className="fw-bold text-primary small text-uppercase ls-2 mb-3">Protocol Selection</Form.Label>
                            <div className="d-flex gap-5">
                                <Form.Check
                                    type="radio"
                                    label="Initialize New Squad"
                                    name="registrationType"
                                    checked={registrationType === 'new'}
                                    onChange={() => setRegistrationType('new')}
                                    className="custom-check"
                                />
                                <Form.Check
                                    type="radio"
                                    label="Link to Active Squad"
                                    name="registrationType"
                                    checked={registrationType === 'existing'}
                                    onChange={() => setRegistrationType('existing')}
                                    className="custom-check"
                                />
                            </div>
                        </div>

                        {/* Group Selection/Creation */}
                        {registrationType === 'new' ? (
                            <Form.Group className="mb-4">
                                <Form.Label>Squad Designation (Group Name)</Form.Label>
                                <Form.Control
                                    className="glass-input"
                                    type="text"
                                    placeholder="e.g. Phoenix Protocol"
                                    value={formData.groupName}
                                    onChange={(e) => setFormData({ ...formData, groupName: e.target.value })}
                                    isInvalid={!!formErrors.groupName}
                                />
                                <Form.Control.Feedback type="invalid">{formErrors.groupName}</Form.Control.Feedback>
                            </Form.Group>
                        ) : (
                            <Form.Group className="mb-4">
                                <Form.Label>Identify Tactical Group</Form.Label>
                                <Form.Select
                                    className="glass-input"
                                    value={formData.groupId}
                                    onChange={(e) => setFormData({ ...formData, groupId: e.target.value })}
                                    isInvalid={!!formErrors.groupId}
                                >
                                    <option value="">Scan for active squads...</option>
                                    {groups.map(group => (
                                        <option key={group._id} value={group._id}>{group.name}</option>
                                    ))}
                                </Form.Select>
                                <Form.Control.Feedback type="invalid">{formErrors.groupId}</Form.Control.Feedback>
                            </Form.Group>
                        )}

                        <div className="divider-glow mb-4"></div>

                        {/* Participant Details */}
                        <Row className="g-4">
                            <Col md={12}>
                                <Form.Group className="mb-4">
                                    <Form.Label>Agent Callsign (Full Name)</Form.Label>
                                    <Form.Control
                                        className="glass-input"
                                        type="text"
                                        value={formData.fullName}
                                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                        isInvalid={!!formErrors.fullName}
                                    />
                                    <Form.Control.Feedback type="invalid">{formErrors.fullName}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row className="g-4">
                            <Col md={6}>
                                <Form.Group className="mb-4">
                                    <Form.Label>Comm Link (Email)</Form.Label>
                                    <Form.Control
                                        className="glass-input"
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        isInvalid={!!formErrors.email}
                                    />
                                    <Form.Control.Feedback type="invalid">{formErrors.email}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-4">
                                    <Form.Label>Contact Number (Phone)</Form.Label>
                                    <Form.Control
                                        className="glass-input"
                                        type="text"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        isInvalid={!!formErrors.phone}
                                    />
                                    <Form.Control.Feedback type="invalid">{formErrors.phone}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row className="g-4">
                            <Col md={6}>
                                <Form.Group className="mb-4">
                                    <Form.Label>Base Organization (Institute)</Form.Label>
                                    <Form.Select
                                        className="glass-input"
                                        value={formData.institute}
                                        onChange={(e) => handleInstituteChange(e.target.value)}
                                        isInvalid={!!formErrors.institute}
                                    >
                                        <option value="">Identify Base...</option>
                                        {institutes.map(inst => (
                                            <option key={inst._id} value={inst._id}>{inst.name}</option>
                                        ))}
                                    </Form.Select>
                                    <Form.Control.Feedback type="invalid">{formErrors.institute}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-4">
                                    <Form.Label>Sector Division (Department)</Form.Label>
                                    <Form.Select
                                        className="glass-input"
                                        value={formData.department}
                                        onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                                        isInvalid={!!formErrors.department}
                                    >
                                        <option value="">Identify Division...</option>
                                        {departments.map(dept => (
                                            <option key={dept._id} value={dept._id}>{dept.name}</option>
                                        ))}
                                    </Form.Select>
                                    <Form.Control.Feedback type="invalid">{formErrors.department}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>

                        {registrationType === 'existing' && (
                            <Form.Group className="mb-4">
                                <Form.Check
                                    type="checkbox"
                                    label="Authorize as Squad Leader"
                                    checked={formData.isGroupLeader}
                                    onChange={(e) => setFormData({ ...formData, isGroupLeader: e.target.checked })}
                                    className="custom-check"
                                />
                            </Form.Group>
                        )}

                        {formErrors.general && (
                            <Alert variant="danger" className="mt-4 border-danger border-opacity-20 text-danger bg-danger bg-opacity-10 py-2 small">
                                <FiZap className="me-2" /> {formErrors.general}
                            </Alert>
                        )}
                    </Form>
                </Modal.Body>
                <Modal.Footer className="border-top border-white border-opacity-10 p-4">
                    <Button variant="transparent" className="text-muted fw-bold" onClick={() => setShowModal(false)}>ABORT</Button>
                    <Button onClick={handleSubmit} className="btn-primary px-5 fw-bold py-3 fs-5">
                        CONFIRM DEPLOYMENT
                    </Button>
                </Modal.Footer>
            </Modal>

            <style dangerouslySetInnerHTML={{
                __html: `
                .text-muted-custom { color: #888; }
                .line-clamp-3 { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
                .logistic-grid { display: grid; grid-template-columns: 1fr; gap: 8px; }
                .logistic-item-mini { display: flex; align-items: center; gap: 10px; font-size: 0.85rem; color: #aaa; }
                .ls-1 { letter-spacing: 1px; }
                .ls-2 { letter-spacing: 2px; }
                .divider-glow { height: 1px; background: linear-gradient(90deg, transparent, var(--accent-glow), transparent); }
            `}} />
        </Container>
    );
};

export default ParticipantEventBrowser;
