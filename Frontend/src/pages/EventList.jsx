import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Spinner, Alert, Form, Modal, Table, Badge } from 'react-bootstrap';
import { FiCalendar, FiMapPin, FiClock, FiSearch, FiPlus, FiEdit2, FiTrash2, FiExternalLink } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const EventList = () => {
    const { user } = useAuth();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState('');

    // CRUD States
    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const [formData, setFormData] = useState({
        title: '', description: '', date: '', time: '', location: '', category: '', rules: '',
        groupMinParticipants: 1, groupMaxParticipants: 4, maxGroupsAllowed: 10
    });
    const [departments, setDepartments] = useState([]);

    const fetchData = async (query = '') => {
        try {
            setLoading(true);
            const { data } = await api.get(`/events?q=${query}`);
            if (data.success) {
                setEvents(data.data.events || data.data);
            }
            const deptRes = await api.get('/departments');
            if (deptRes.data.success) {
                setDepartments(deptRes.data.data.departments || deptRes.data.data);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch events');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleOpenModal = (event = null) => {
        if (event) {
            setFormData({
                title: event.title,
                description: event.description,
                date: event.date?.split('T')[0] || event.date,
                time: event.time,
                location: event.location,
                category: event.category,
                department: event.department?._id || event.department,
                rules: Array.isArray(event.rules) ? event.rules.join('\n') : event.rules,
                groupMinParticipants: event.groupMinParticipants,
                groupMaxParticipants: event.groupMaxParticipants,
                maxGroupsAllowed: event.maxGroupsAllowed
            });
            setEditMode(true);
            setSelectedId(event._id);
        } else {
            setFormData({
                title: '', description: '', date: '', time: '', location: '', category: '', rules: '',
                groupMinParticipants: 1, groupMaxParticipants: 4, maxGroupsAllowed: 10, department: ''
            });
            setEditMode(false);
        }
        setShowModal(true);
    };

    const handleSave = async () => {
        try {
            const payload = {
                ...formData,
                rules: formData.rules.split('\n').filter(r => r.trim()),
                department: formData.department || undefined
            };
            let res;
            if (editMode) {
                res = await api.put(`/events/${selectedId}`, payload);
            } else {
                res = await api.post('/events', payload);
            }
            if (res.data.success) {
                setShowModal(false);
                fetchData();
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Save failed');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this event?')) {
            try {
                await api.delete(`/events/${id}`);
                fetchData();
            } catch (err) {
                alert(err.response?.data?.message || 'Delete failed');
            }
        }
    };

    const formatDate = (dateStr) => {
        try {
            const date = new Date(dateStr);
            return isNaN(date.getTime()) ? dateStr : date.toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric'
            });
        } catch {
            return dateStr;
        }
    };

    return (
        <Container fluid className="py-4 animate-fade-in">
            <div className="d-md-flex justify-content-between align-items-end mb-5 gap-4">
                <div>
                    <Badge bg="transparent" className="border border-opacity-25 px-3 py-2 mb-3 rounded-pill text-uppercase fw-bold ls-1" style={{ color: 'var(--accent-primary)', borderColor: 'var(--accent-primary)' }}>
                        Events Catalogue
                    </Badge>
                    <h1 className="fw-bold display-5 mb-1 text-white">Discover <span className="text-gradient">Experiences</span></h1>
                    <p className="text-white opacity-75 mb-0">Browse through various technical and cultural festivities.</p>
                </div>

                <Form onSubmit={(e) => { e.preventDefault(); fetchData(search); }} className="mt-4 mt-md-0 d-flex gap-3 flex-grow-1 flex-md-grow-0" style={{ maxWidth: '600px' }}>
                    <div className="search-box-container flex-grow-1">
                        <div className="input-group glass-panel border-opacity-10 overflow-hidden">
                            <span className="input-group-text bg-transparent border-0 text-muted ps-3"><FiSearch /></span>
                            <Form.Control
                                type="text"
                                placeholder="Search experiences..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="bg-transparent border-0 text-white ps-2 shadow-none py-2"
                            />
                        </div>
                    </div>
                    {(user?.role === 'admin' || user?.role === 'coordinator') && (
                        <Button className="btn-primary d-flex align-items-center gap-2 px-4 whitespace-nowrap" onClick={() => handleOpenModal()}>
                            <FiPlus /> HOST EVENT
                        </Button>
                    )}
                </Form>
            </div>

            <div className="glass-panel p-0 overflow-hidden border-0 mb-4">
                {loading ? (
                    <div className="text-center w-100 py-5">
                        <Spinner animation="grow" style={{ color: 'var(--accent-primary)' }} />
                        <p className="mt-4 text-muted fw-bold text-uppercase small ls-2">Querying the grid...</p>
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
                                    <th className="px-4 py-4">Title & Details</th>
                                    <th className="py-4">Category</th>
                                    <th className="py-4">Schedule</th>
                                    <th className="py-4">Location</th>
                                    <th className="py-4">Access</th>
                                    <th className="text-end px-4 py-4">Control</th>
                                </tr>
                            </thead>
                            <tbody>
                                {events.length > 0 ? events.map((event) => (
                                    <tr key={event._id}>
                                        <td className="px-4 py-3">
                                            <div className="fw-bold text-white mb-1">{event.title}</div>
                                            <div className="text-muted small text-truncate" style={{ maxWidth: '280px' }}>{event.description}</div>
                                        </td>
                                        <td className="py-3">
                                            <Badge bg="transparent" className="border px-3 py-1 rounded-pill small" style={{ borderColor: 'var(--accent-primary)', color: 'var(--accent-primary)' }}>
                                                {event.category}
                                            </Badge>
                                        </td>
                                        <td className="py-3">
                                            <div className="text-white small d-flex align-items-center gap-2">
                                                <FiCalendar style={{ color: 'var(--accent-primary)' }} /> {formatDate(event.date)}
                                            </div>
                                            <div className="text-muted extra-small d-flex align-items-center gap-2 mt-1">
                                                <FiClock /> {event.time}
                                            </div>
                                        </td>
                                        <td className="py-3">
                                            <div className="text-muted small d-flex align-items-center gap-2">
                                                <FiMapPin style={{ color: 'var(--accent-primary)' }} /> {event.location}
                                            </div>
                                        </td>
                                        <td className="py-3">
                                            <Badge bg="transparent" className="border border-secondary text-secondary px-3 py-1 rounded-pill small" style={{ color: 'var(--accent-secondary)', borderColor: 'rgba(168, 85, 247, 0.3)' }}>
                                                {event.department?.name || 'Open Access'}
                                            </Badge>
                                        </td>
                                        <td className="text-end px-4 py-3">
                                            <div className="d-flex justify-content-end gap-2">
                                                <Button as={Link} to={`/events/${event._id}`} className="btn-glass-action btn-sm px-3">
                                                    <FiExternalLink /> VIEW
                                                </Button>
                                                {(user?.role === 'admin' || user?.role === 'coordinator') && (
                                                    <>
                                                        <Button variant="outline-primary" size="sm" className="btn-edit-action" onClick={() => handleOpenModal(event)}>
                                                            <FiEdit2 />
                                                        </Button>
                                                        <Button variant="outline-danger" size="sm" className="btn-delete-action" onClick={() => handleDelete(event._id)}>
                                                            <FiTrash2 />
                                                        </Button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="6" className="text-center py-5 text-muted">
                                            No events matched your search parameters.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </Table>
                    </div>
                )}
            </div>

            {/* Event CRUD Modal */}
            <Modal show={showModal} onHide={() => setShowModal(false)} centered size="lg" contentClassName="glass-modal">
                <Modal.Header closeButton className="border-bottom border-white border-opacity-10 px-4 py-3">
                    <Modal.Title className="fw-bold text-white h4 mb-0">
                        {editMode ? 'Refine Event Profile' : 'Configure New Event'}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="p-4">
                    <Form className="dark-form">
                        <Row className="g-4">
                            <Col md={12}>
                                <Form.Group>
                                    <Form.Label>Event Title</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="Enter event name"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={12}>
                                <Form.Group>
                                    <Form.Label>Detailed Description</Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        rows={3}
                                        placeholder="What is this event about?"
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={4}>
                                <Form.Group>
                                    <Form.Label>Event Date</Form.Label>
                                    <Form.Control
                                        type="date"
                                        value={formData.date}
                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={4}>
                                <Form.Group>
                                    <Form.Label>Commencement Time</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="e.g. 10:30 AM"
                                        value={formData.time}
                                        onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={4}>
                                <Form.Group>
                                    <Form.Label>Event Venue</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="Auditorium / Lab"
                                        value={formData.location}
                                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label>Functional Category</Form.Label>
                                    <Form.Select
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    >
                                        <option value="">Select Category</option>
                                        <option value="Technical">Technical</option>
                                        <option value="Cultural">Cultural</option>
                                        <option value="Sports">Sports</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label>Owning Department</Form.Label>
                                    <Form.Select
                                        value={formData.department}
                                        onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                                    >
                                        <option value="">Public Event (All Departments)</option>
                                        {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                            <Col md={4}>
                                <Form.Group>
                                    <Form.Label>Min Team Size</Form.Label>
                                    <Form.Control
                                        type="number"
                                        value={formData.groupMinParticipants}
                                        onChange={(e) => setFormData({ ...formData, groupMinParticipants: e.target.value })}
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={4}>
                                <Form.Group>
                                    <Form.Label>Max Team Size</Form.Label>
                                    <Form.Control
                                        type="number"
                                        value={formData.groupMaxParticipants}
                                        onChange={(e) => setFormData({ ...formData, groupMaxParticipants: e.target.value })}
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={4}>
                                <Form.Group>
                                    <Form.Label>Cap on Teams</Form.Label>
                                    <Form.Control
                                        type="number"
                                        value={formData.maxGroupsAllowed}
                                        onChange={(e) => setFormData({ ...formData, maxGroupsAllowed: e.target.value })}
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={12}>
                                <Form.Group>
                                    <Form.Label>Participation Rules (Newline delimited)</Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        rows={3}
                                        placeholder="1. Rule one\n2. Rule two"
                                        value={formData.rules}
                                        onChange={(e) => setFormData({ ...formData, rules: e.target.value })}
                                    />
                                </Form.Group>
                            </Col>
                        </Row>
                    </Form>
                </Modal.Body>
                <Modal.Footer className="border-top border-white border-opacity-10 p-4">
                    <Button variant="transparent" className="text-muted fw-bold" onClick={() => setShowModal(false)}>ABORT</Button>
                    <Button className="btn-primary px-4 fw-bold" onClick={handleSave}>
                        {editMode ? 'SAVE CHANGES' : 'DEPLOY EVENT'}
                    </Button>
                </Modal.Footer>
            </Modal>

        </Container>
    );
};

export default EventList;
