import React, { useState, useEffect } from 'react';
import { Table, Button, Container, Modal, Form, Spinner, Alert, Badge, Row, Col } from 'react-bootstrap';
import { FiPlus, FiUsers, FiLayers, FiSearch, FiEdit2, FiTrash2, FiCheck, FiX, FiArrowLeft, FiExternalLink } from 'react-icons/fi';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';

const GroupList = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const queryParams = new URLSearchParams(location.search);
    const eventId = queryParams.get('eventId');

    const [groups, setGroups] = useState([]);
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({ name: '', isPaymentDone: false, isPresent: false });
    const [editMode, setEditMode] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const [errors, setErrors] = useState({});

    const fetchData = async () => {
        try {
            setLoading(true);
            const endpoint = eventId ? `/events/${eventId}/groups` : '/groups';
            const { data } = await api.get(endpoint);
            if (data.success) {
                setGroups(data.data.groups || data.data);
            }

            if (eventId) {
                const eventRes = await api.get(`/events/${eventId}`);
                if (eventRes.data.success) {
                    setEvent(eventRes.data.data);
                }
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch groups');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [eventId]);

    const handleOpenModal = (group = null) => {
        setErrors({});
        if (group) {
            setFormData({ name: group.name, isPaymentDone: group.isPaymentDone, isPresent: group.isPresent });
            setEditMode(true);
            setSelectedId(group._id);
        } else {
            setFormData({ name: '', isPaymentDone: false, isPresent: false });
            setEditMode(false);
        }
        setShowModal(true);
    };

    const handleSave = async () => {
        if (!formData.name.trim()) {
            setErrors({ name: 'Group designation required.' });
            return;
        }

        try {
            let res;
            if (editMode) {
                res = await api.put(`/groups/${selectedId}`, formData);
            } else {
                if (!eventId) {
                    setErrors({ general: 'Event context required for group formation.' });
                    return;
                }
                res = await api.post(`/events/${eventId}/groups`, formData);
            }

            if (res.data.success) {
                setShowModal(false);
                fetchData();
            }
        } catch (err) {
            setErrors({ general: err.response?.data?.message || 'Transaction aborted.' });
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Dissolve this group formation? All participant links will be severed.')) {
            try {
                await api.delete(`/groups/${id}`);
                fetchData();
            } catch (err) {
                alert(err.response?.data?.message || 'Dissolution failed');
            }
        }
    };

    return (
        <Container fluid className="py-4 animate-fade-in">
            <div className="d-flex justify-content-between align-items-end mb-5 gap-4 flex-wrap">
                <div>
                    <Badge bg="transparent" className="border border-opacity-25 px-3 py-2 mb-3 rounded-pill text-uppercase fw-bold ls-1" style={{ color: 'var(--accent-primary)', borderColor: 'var(--accent-primary)' }}>
                        Group Deployment
                    </Badge>
                    <h1 className="fw-bold display-5 mb-1 text-white">Collaboration <span className="text-gradient">Hub</span></h1>
                    <p className="text-white opacity-75 mb-0">
                        {event ? `Managing active fleets for: ${event.title}` : 'Overseeing tactical group formations and operational status.'}
                    </p>
                </div>
                <div className="d-flex gap-3">
                    {eventId && (
                        <Button as={Link} to="/admin/events" className="btn-glass-action d-flex align-items-center gap-2 px-4 shadow-lg border-0 bg-white bg-opacity-5 text-white">
                            <FiArrowLeft /> BACK TO EVENTS
                        </Button>
                    )}
                    <Button className="btn-primary d-flex align-items-center gap-2 px-4 shadow-lg border-0" onClick={() => handleOpenModal()}>
                        <FiPlus /> INITIALIZE GROUP
                    </Button>
                </div>
            </div>

            <div className="glass-panel p-0 overflow-hidden border-0 mb-4">
                {loading ? (
                    <div className="text-center w-100 py-5">
                        <Spinner animation="grow" style={{ color: 'var(--accent-primary)' }} />
                        <p className="mt-4 text-muted fw-bold text-uppercase small ls-2">Synchronizing tactical units...</p>
                    </div>
                ) : error ? (
                    <Alert variant="danger" className="glass-panel border-danger border-opacity-20 text-danger bg-danger bg-opacity-10 m-4">
                        {error}
                    </Alert>
                ) : (
                    <div className="table-responsive">
                        <Table className="table-dark-custom mb-0">
                            <thead>
                                <tr>
                                    <th className="px-4 py-4">Index</th>
                                    <th className="py-4">Group Identity</th>
                                    <th className="py-4">Fleet Strength</th>
                                    <th className="py-4">Operational Status</th>
                                    <th className="text-end px-4 py-4">Command Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {groups.length > 0 ? groups.map((group, index) => (
                                    <tr key={group._id}>
                                        <td className="px-4 py-3 text-muted fw-bold">#{index + 1}</td>
                                        <td className="py-3">
                                            <div className="d-flex align-items-center gap-3">
                                                <div className="p-2 bg-opacity-10 rounded-3" style={{ border: '1px solid rgba(255,255,255,0.05)', background: 'rgba(191, 122, 255, 0.1)', color: 'var(--accent-primary)' }}>
                                                    <FiUsers size={18} />
                                                </div>
                                                <div>
                                                    <div className="text-white fw-bold">{group.name}</div>
                                                    <div className="text-muted extra-small uppercase ls-1">UID: {group._id.slice(-6)}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-3">
                                            <Badge bg="transparent" className="border px-3 py-1 rounded-pill small" style={{ color: 'var(--accent-secondary)', borderColor: 'var(--accent-secondary)' }}>
                                                {group.participants?.length || 0} OPERATIVES
                                            </Badge>
                                        </td>
                                        <td className="py-3">
                                            <div className="d-flex flex-column gap-1">
                                                <div className="d-flex align-items-center gap-2 extra-small uppercase fw-bold ls-1" style={{ color: group.isPaymentDone ? 'var(--accent-secondary)' : '#ef4444' }}>
                                                    {group.isPaymentDone ? <FiCheck /> : <FiX />} Credits: {group.isPaymentDone ? 'VERIFIED' : 'PENDING'}
                                                </div>
                                                <div className="d-flex align-items-center gap-2 extra-small uppercase fw-bold ls-1" style={{ color: group.isPresent ? 'var(--accent-secondary)' : '#ef4444' }}>
                                                    {group.isPresent ? <FiCheck /> : <FiX />} Presence: {group.isPresent ? 'ACTIVE' : 'INACTIVE'}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="text-end px-4 py-3">
                                            <div className="d-flex justify-content-end gap-2">
                                                <Button
                                                    as={Link}
                                                    to={`/admin/participants?groupId=${group._id}`}
                                                    className="btn-glass-action btn-sm px-3"
                                                >
                                                    <FiExternalLink className="me-1" /> ROSTER
                                                </Button>
                                                <Button variant="outline-primary" size="sm" className="btn-edit-action" onClick={() => handleOpenModal(group)}>
                                                    <FiEdit2 />
                                                </Button>
                                                <Button variant="outline-danger" size="sm" className="btn-delete-action" onClick={() => handleDelete(group._id)}>
                                                    <FiTrash2 />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="5" className="text-center py-5 text-muted">
                                            No tactical units detected in this sector.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </Table>
                    </div>
                )}
            </div>

            {/* Group Modal */}
            <Modal show={showModal} onHide={() => setShowModal(false)} centered contentClassName="glass-modal">
                <Modal.Header closeButton className="border-bottom border-white border-opacity-10 px-4 py-3">
                    <Modal.Title className="fw-bold text-white h4 mb-0">
                        {editMode ? 'Refine Tactical Unit' : 'Initialize New Fleet'}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="p-4">
                    <Form className="dark-form">
                        <Form.Group className="mb-4">
                            <Form.Label>Unit Designation (Name)</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="e.g. Phantom Strikers"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                isInvalid={!!errors.name}
                            />
                            <Form.Control.Feedback type="invalid">{errors.name}</Form.Control.Feedback>
                        </Form.Group>

                        <Row className="g-3 mt-2">
                            <Col xs={6}>
                                <div className="p-3 rounded-3 bg-white bg-opacity-5 border border-white border-opacity-10 h-100">
                                    <Form.Check
                                        type="switch"
                                        id="payment-switch"
                                        label="Credits Verified"
                                        checked={formData.isPaymentDone}
                                        onChange={(e) => setFormData({ ...formData, isPaymentDone: e.target.checked })}
                                        className="custom-check text-white small fw-bold"
                                    />
                                </div>
                            </Col>
                            <Col xs={6}>
                                <div className="p-3 rounded-3 bg-white bg-opacity-5 border border-white border-opacity-10 h-100">
                                    <Form.Check
                                        type="switch"
                                        id="presence-switch"
                                        label="Unit Active"
                                        checked={formData.isPresent}
                                        onChange={(e) => setFormData({ ...formData, isPresent: e.target.checked })}
                                        className="custom-check text-white small fw-bold"
                                    />
                                </div>
                            </Col>
                        </Row>

                        {errors.general && (
                            <Alert variant="danger" className="mt-4 border-danger border-opacity-20 text-danger bg-danger bg-opacity-10 py-2 small">
                                <FiX className="me-2" /> {errors.general}
                            </Alert>
                        )}
                    </Form>
                </Modal.Body>
                <Modal.Footer className="border-top border-white border-opacity-10 p-4">
                    <Button variant="transparent" className="text-muted fw-bold" onClick={() => setShowModal(false)}>ABORT</Button>
                    <Button className="btn-primary px-4 fw-bold" onClick={handleSave}>
                        {editMode ? 'COMMIT CHANGES' : 'DEPLOY UNIT'}
                    </Button>
                </Modal.Footer>
            </Modal>

        </Container>
    );
};

export default GroupList;
