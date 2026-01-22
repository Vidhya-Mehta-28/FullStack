import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Modal, Form, Spinner, Alert, Badge } from 'react-bootstrap';
import { FiAward, FiStar, FiUser, FiPlus, FiEdit2, FiTrash2, FiClock, FiZap, FiArrowLeft, FiMoreVertical } from 'react-icons/fi';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const WinnerDisplay = () => {
    const { user } = useAuth();
    const [eventResults, setEventResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // CRUD States
    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const [formData, setFormData] = useState({
        event: '', rank: 1, group: '', participant: '', prize: ''
    });

    // Dropdown data
    const [events, setEvents] = useState([]);
    const [groups, setGroups] = useState([]);
    const [participants, setParticipants] = useState([]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/winners');
            if (data.success) {
                // Group winners by event
                const grouped = data.data.reduce((acc, curr) => {
                    const eventId = curr.event?._id || curr.event;
                    const eventTitle = curr.event?.title || 'Unknown Event';
                    if (!acc[eventId]) acc[eventId] = { _id: eventId, eventName: eventTitle, winners: [] };
                    acc[eventId].winners.push(curr);
                    return acc;
                }, {});
                setEventResults(Object.values(grouped));
            }

            if (user?.role === 'admin' || user?.role === 'coordinator') {
                const [eRes, gRes, pRes] = await Promise.all([
                    api.get('/events'),
                    api.get('/groups'),
                    api.get('/participants')
                ]);
                setEvents(eRes.data.data.events || eRes.data.data);
                setGroups(gRes.data.data.groups || gRes.data.data);
                setParticipants(pRes.data.data.participants || pRes.data.data);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to sync victory records.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleOpenModal = (winner = null) => {
        if (winner) {
            setFormData({
                event: winner.event?._id || winner.event,
                rank: winner.rank,
                group: winner.group?._id || winner.group || '',
                participant: winner.participant?._id || winner.participant || '',
                prize: winner.prize
            });
            setEditMode(true);
            setSelectedId(winner._id);
        } else {
            setFormData({ event: '', rank: 1, group: '', participant: '', prize: '' });
            setEditMode(false);
        }
        setShowModal(true);
    };

    const handleSave = async () => {
        try {
            let res;
            if (editMode) {
                res = await api.put(`/winners/${selectedId}`, formData);
            } else {
                res = await api.post('/winners', formData);
            }
            if (res.data.success) {
                setShowModal(false);
                fetchData();
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Authorization failed or input error.');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Strike this champion from the records?')) {
            try {
                await api.delete(`/winners/${id}`);
                fetchData();
            } catch (err) {
                alert(err.response?.data?.message || 'Purge failed');
            }
        }
    };

    const renderPodium = (winners) => {
        if (!winners || winners.length === 0) return null;

        const first = winners.find(w => w.rank === 1);
        const second = winners.find(w => w.rank === 2);
        const third = winners.find(w => w.rank === 3);

        return (
            <div className="podium-container mt-5 mb-4 px-3">
                <Row className="justify-content-center align-items-end g-0">
                    {/* 2nd Place */}
                    <Col xs={4} className="order-1 text-center">
                        <div className="podium-step step-2 animate-fade-in-up delay-1">
                            <div className="avatar-glass silver-border mb-3 mx-auto">
                                <span className="rank-number">2</span>
                            </div>
                            <h6 className="winner-name text-white-50">{second?.group?.name || second?.participant?.fullName || second?.participant?.name || '---'}</h6>
                            <div className="prize-badge silver-text small">{second?.prize || 'Silver Merit'}</div>
                            <div className="podium-block silver-gradient mt-3"></div>
                        </div>
                    </Col>

                    {/* 1st Place */}
                    <Col xs={4} className="order-2 text-center">
                        <div className="podium-step step-1 animate-fade-in-up">
                            <FiAward size={32} className="text-gold mb-2 pulse-animation" />
                            <div className="avatar-glass gold-border mb-3 mx-auto">
                                <span className="rank-number gold-text">1</span>
                            </div>
                            <h5 className="winner-name fw-bold text-white mb-1">{first?.group?.name || first?.participant?.fullName || first?.participant?.name || '---'}</h5>
                            <div className="prize-badge gold-text fw-bold">{first?.prize || 'Grand Champion'}</div>
                            <div className="podium-block gold-gradient mt-3"></div>
                        </div>
                    </Col>

                    {/* 3rd Place */}
                    <Col xs={4} className="order-3 text-center">
                        <div className="podium-step step-3 animate-fade-in-up delay-2">
                            <div className="avatar-glass bronze-border mb-3 mx-auto">
                                <span className="rank-number">3</span>
                            </div>
                            <h6 className="winner-name text-white-50">{third?.group?.name || third?.participant?.fullName || third?.participant?.name || '---'}</h6>
                            <div className="prize-badge bronze-text small">{third?.prize || 'Bronze Merit'}</div>
                            <div className="podium-block bronze-gradient mt-3"></div>
                        </div>
                    </Col>
                </Row>
            </div>
        );
    };

    return (
        <Container className="py-5 animate-fade-in">
            <div className="d-flex justify-content-between align-items-end mb-5 flex-wrap gap-4">
                <div className="flex-grow-1">
                    <Badge bg="transparent" className="border border-opacity-25 px-3 py-2 mb-3 rounded-pill text-uppercase fw-bold ls-1" style={{ color: 'var(--accent-primary)', borderColor: 'var(--accent-primary)' }}>
                        Hall of Champions
                    </Badge>
                    <h1 className="fw-bold display-4 text-white mb-1">Tournament <span className="text-gradient">Legends</span></h1>
                    <p className="text-white-50 mb-0 ls-1">Immortalizing excellence across every operational sector.</p>
                </div>
                {(user?.role === 'admin' || user?.role === 'coordinator') && (
                    <Button className="btn-primary d-flex align-items-center gap-2 px-4 shadow-lg border-0" onClick={() => handleOpenModal()}>
                        <FiPlus /> DECLARE VICTORY
                    </Button>
                )}
            </div>

            <Row xs={1} lg={2} className="g-4">
                {loading ? (
                    <Col xs={12} className="text-center py-5">
                        <Spinner animation="grow" style={{ color: 'var(--accent-primary)' }} />
                        <p className="mt-4 text-white-50 fw-bold text-uppercase small ls-2">Validating achievement logs...</p>
                    </Col>
                ) : eventResults.length > 0 ? eventResults.map((event, idx) => (
                    <Col key={idx}>
                        <Card className="glass-panel h-100 border-0 overflow-hidden shadow-lg hover-lift">
                            <Card.Header className="bg-white bg-opacity-5 border-bottom border-white border-opacity-10 p-4 d-flex justify-content-between align-items-center">
                                <div>
                                    <h4 className="fw-bold text-white mb-0">{event.eventName}</h4>
                                    <div className="extra-small text-muted uppercase mt-1 ls-1"><FiZap className="me-1" style={{ color: 'var(--accent-primary)' }} /> Sector {idx + 1} finalized</div>
                                </div>
                                {(user?.role === 'admin' || user?.role === 'coordinator') && (
                                    <Button variant="transparent" className="p-0 text-muted" onClick={() => handleOpenModal()}>
                                        <FiMoreVertical />
                                    </Button>
                                )}
                            </Card.Header>
                            <Card.Body className="p-0">
                                {renderPodium(event.winners)}

                                {(user?.role === 'admin' || user?.role === 'coordinator') && (
                                    <div className="p-4 bg-black bg-opacity-20">
                                        <Table className="table-dark-custom mb-0 small">
                                            <thead>
                                                <tr>
                                                    <th className="py-2">Rank</th>
                                                    <th className="py-2">Victor</th>
                                                    <th className="py-2">Bounty</th>
                                                    <th className="text-end py-2">Ops</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {event.winners.sort((a, b) => a.rank - b.rank).map(w => (
                                                    <tr key={w._id}>
                                                        <td className="fw-bold" style={{ color: 'var(--accent-primary)' }}>#{w.rank}</td>
                                                        <td className="text-white">{w.group?.name || w.participant?.fullName || w.participant?.name}</td>
                                                        <td className="fw-bold" style={{ color: 'var(--accent-secondary)' }}>{w.prize}</td>
                                                        <td className="text-end">
                                                            <div className="d-flex justify-content-end gap-2">
                                                                <Button variant="link" className="p-0 text-muted hover-primary" onClick={() => handleOpenModal(w)}><FiEdit2 size={12} /></Button>
                                                                <Button variant="link" className="p-0 text-danger" onClick={() => handleDelete(w._id)}><FiTrash2 size={12} /></Button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </Table>
                                    </div>
                                )}
                            </Card.Body>
                        </Card>
                    </Col>
                )) : (
                    <Col xs={12} className="text-center py-5">
                        <div className="glass-panel p-5">
                            <FiAward size={64} className="text-white-50 mb-4 opacity-25" />
                            <h3 className="text-white-50">Arena Empty</h3>
                            <p className="text-white opacity-75">No tactical victories have been recorded for the current cycle.</p>
                        </div>
                    </Col>
                )}
            </Row>

            {/* Winner CRUD Modal */}
            <Modal show={showModal} onHide={() => setShowModal(false)} centered contentClassName="glass-modal">
                <Modal.Header closeButton className="border-bottom border-white border-opacity-10 px-4 py-3">
                    <Modal.Title className="fw-bold text-white h4 mb-0">
                        {editMode ? 'Refine Victory Record' : 'Log New Achievement'}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="p-4">
                    <Form className="dark-form">
                        <Form.Group className="mb-4">
                            <Form.Label>Target Event</Form.Label>
                            <Form.Select className="glass-input" value={formData.event} onChange={(e) => setFormData({ ...formData, event: e.target.value })}>
                                <option value="">Select Operational Sector</option>
                                {events.map(e => <option key={e._id} value={e._id}>{e.title}</option>)}
                            </Form.Select>
                        </Form.Group>
                        <Row className="g-4">
                            <Col md={6}>
                                <Form.Group className="mb-4">
                                    <Form.Label>Standing (Rank)</Form.Label>
                                    <Form.Select className="glass-input" value={formData.rank} onChange={(e) => setFormData({ ...formData, rank: parseInt(e.target.value) })}>
                                        <option value={1}>1st - Champion</option>
                                        <option value={2}>2nd - Runner Up</option>
                                        <option value={3}>3rd - Second Runner Up</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-4">
                                    <Form.Label>Bounty (Prize)</Form.Label>
                                    <Form.Control className="glass-input" type="text" placeholder="e.g. $1000 + Trophy" value={formData.prize} onChange={(e) => setFormData({ ...formData, prize: e.target.value })} />
                                </Form.Group>
                            </Col>
                        </Row>
                        <Form.Group className="mb-4">
                            <Form.Label>Victor Type</Form.Label>
                            <div className="d-flex gap-4 p-3 rounded-3 bg-white bg-opacity-5 border border-white border-opacity-10 mb-3">
                                <Form.Check type="radio" label="Force (Group)" name="winnerType" checked={!!formData.group} onChange={() => setFormData({ ...formData, participant: '', group: 'placeholder' })} className="custom-check" />
                                <Form.Check type="radio" label="Agent (Individual)" name="winnerType" checked={!!formData.participant} onChange={() => setFormData({ ...formData, group: '', participant: 'placeholder' })} className="custom-check" />
                            </div>
                            {formData.group !== '' && (
                                <Form.Select className="glass-input" value={formData.group === 'placeholder' ? '' : formData.group} onChange={(e) => setFormData({ ...formData, group: e.target.value })}>
                                    <option value="">Identify Tactical Group</option>
                                    {groups.map(g => <option key={g._id} value={g._id}>{g.name}</option>)}
                                </Form.Select>
                            )}
                            {formData.participant !== '' && (
                                <Form.Select className="glass-input" value={formData.participant === 'placeholder' ? '' : formData.participant} onChange={(e) => setFormData({ ...formData, participant: e.target.value })}>
                                    <option value="">Identify Individual Agent</option>
                                    {participants.map(p => <option key={p._id} value={p._id}>{p.fullName || p.name}</option>)}
                                </Form.Select>
                            )}
                        </Form.Group>
                    </Form>
                </Modal.Body>
                <Modal.Footer className="border-top border-white border-opacity-10 p-4">
                    <Button variant="transparent" className="text-muted fw-bold" onClick={() => setShowModal(false)}>ABORT</Button>
                    <Button className="btn-primary px-4 fw-bold" onClick={handleSave}>{editMode ? 'UPDATE RECORD' : 'CONFIRM VICTORY'}</Button>
                </Modal.Footer>
            </Modal>

        </Container>
    );
};

export default WinnerDisplay;
