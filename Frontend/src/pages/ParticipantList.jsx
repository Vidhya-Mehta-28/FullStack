import React, { useState, useEffect } from 'react';
import { Table, Button, Container, Badge, Form, Modal, Spinner, Alert, Row, Col } from 'react-bootstrap';
import { FiPlus, FiUser, FiMail, FiBriefcase, FiEdit2, FiTrash2, FiStar, FiArrowLeft, FiSearch } from 'react-icons/fi';
import { useLocation, Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const ParticipantList = () => {
    const { user } = useAuth();
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const groupId = queryParams.get('groupId');

    const [participants, setParticipants] = useState([]);
    const [group, setGroup] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({ fullName: '', email: '', phone: '', institute: '', department: '', isGroupLeader: false });
    const [editMode, setEditMode] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const [errors, setErrors] = useState({});

    // For dropdowns
    const [institutes, setInstitutes] = useState([]);
    const [departments, setDepartments] = useState([]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const endpoint = groupId ? `/groups/${groupId}/participants` : '/participants';
            const { data } = await api.get(endpoint);
            if (data.success) {
                setParticipants(data.data.participants || data.data);
            }

            if (groupId) {
                const groupRes = await api.get(`/groups/${groupId}`);
                if (groupRes.data.success) {
                    setGroup(groupRes.data.data);
                }
            }

            const instRes = await api.get('/institutes');
            if (instRes.data.success) {
                setInstitutes(instRes.data.data.institutes || instRes.data.data);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch participants');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [groupId]);

    const handleInstituteChange = async (instId) => {
        setFormData({ ...formData, institute: instId, department: '' });
        if (instId) {
            try {
                const { data } = await api.get(`/institutes/${instId}/departments`);
                if (data.success) {
                    setDepartments(data.data);
                }
            } catch (err) {
                console.error('Failed to fetch departments');
            }
        } else {
            setDepartments([]);
        }
    };

    const handleOpenModal = (p = null) => {
        setErrors({});
        if (p) {
            setFormData({
                fullName: p.fullName,
                email: p.email,
                phone: p.phone || '',
                institute: p.institute?._id || p.institute,
                department: p.department?._id || p.department,
                isGroupLeader: p.isGroupLeader
            });
            if (p.institute) handleInstituteChange(p.institute?._id || p.institute);
            setEditMode(true);
            setSelectedId(p._id);
        } else {
            setFormData({ fullName: '', email: '', phone: '', institute: '', department: '', isGroupLeader: false });
            setEditMode(false);
        }
        setShowModal(true);
    };

    const handleSave = async () => {
        if (!formData.fullName.trim() || !formData.email.trim() || !formData.phone.trim()) {
            setErrors({ general: 'Identity credentials (Name, Email & Phone) are mandatory.' });
            return;
        }

        try {
            let res;
            if (editMode) {
                res = await api.put(`/participants/${selectedId}`, formData);
            } else {
                if (!groupId) {
                    setErrors({ general: 'Active group context required for enrollment.' });
                    return;
                }
                res = await api.post(`/groups/${groupId}/participants`, {
                    ...formData,
                    user: user?._id || user?.id
                });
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
        if (window.confirm('Terminate participant registration? This action is irreversible.')) {
            try {
                await api.delete(`/participants/${id}`);
                fetchData();
            } catch (err) {
                alert(err.response?.data?.message || 'Deletion failed');
            }
        }
    };

    return (
        <Container fluid className="py-4 animate-fade-in">
            <div className="d-flex justify-content-between align-items-end mb-5 gap-4 flex-wrap">
                <div>
                    <Badge bg="transparent" className="border border-opacity-25 px-3 py-2 mb-3 rounded-pill text-uppercase fw-bold ls-1" style={{ color: 'var(--accent-secondary)', borderColor: 'var(--accent-secondary)' }}>
                        Operator Terminal
                    </Badge>
                    <h1 className="fw-bold display-5 mb-1 text-white">Participants <span className="text-gradient">Registry</span></h1>
                    <p className="text-white opacity-75 mb-0">
                        {group ? `Group: ${group.name} | Protocol: ${group.event?.title || 'System Wide'}` : 'Global database of active event participants.'}
                    </p>
                </div>
                <div className="d-flex gap-3">
                    {groupId && (
                        <Button as={Link} to={`/admin/groups?eventId=${group?.event?._id}`} className="btn-glass-action d-flex align-items-center gap-2 px-4 shadow-lg border-0 bg-white bg-opacity-5 text-white">
                            <FiArrowLeft /> BACK TO GROUPS
                        </Button>
                    )}
                    {groupId ? (
                        <Button className="btn-primary d-flex align-items-center gap-2 px-4 shadow-lg border-0" onClick={() => handleOpenModal()}>
                            <FiPlus /> ENROLL PARTICIPANT
                        </Button>
                    ) : (
                        <Badge bg="transparent" className="border border-white border-opacity-10 text-white-50 px-3 py-2 d-flex align-items-center small">
                            SELECT GROUP TO ENROLL
                        </Badge>
                    )}
                </div>
            </div>

            <div className="glass-panel p-0 overflow-hidden border-0 mb-4">
                {loading ? (
                    <div className="text-center w-100 py-5">
                        <Spinner animation="grow" style={{ color: 'var(--accent-primary)' }} />
                        <p className="mt-4 text-muted fw-bold text-uppercase small ls-2">Scanning biometric database...</p>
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
                                    <th className="py-4">Identity</th>
                                    <th className="py-4">Communication & Contact</th>
                                    <th className="py-4">Affiliation</th>
                                    <th className="py-4">Operational Status</th>
                                    <th className="text-end px-4 py-4">Authorization</th>
                                </tr>
                            </thead>
                            <tbody>
                                {participants.length > 0 ? participants.map((p, index) => (
                                    <tr key={p._id}>
                                        <td className="px-4 py-3 text-muted fw-bold">#{index + 1}</td>
                                        <td className="py-3">
                                            <div className="d-flex align-items-center gap-3">
                                                <div className={`p-2 rounded-circle d-flex align-items-center justify-content-center ${p.isGroupLeader ? 'bg-warning bg-opacity-10 text-warning' : 'bg-opacity-10'}`} style={{ width: '40px', height: '40px', border: '1px solid rgba(255,255,255,0.05)', background: p.isGroupLeader ? 'rgba(251, 191, 36, 0.1)' : 'rgba(191, 122, 255, 0.1)', color: p.isGroupLeader ? '#fbbf24' : 'var(--accent-primary)' }}>
                                                    {p.isGroupLeader ? <FiStar /> : <FiUser />}
                                                </div>
                                                <div>
                                                    <div className="text-white fw-bold d-flex align-items-center gap-2">
                                                        {p.fullName}
                                                    </div>
                                                    <div className="text-muted extra-small uppercase ls-1">Record ID: {p._id.slice(-6)}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-3">
                                            <div className="text-muted small d-flex align-items-center gap-2 mb-1">
                                                <FiMail style={{ color: 'var(--accent-primary)' }} /> {p.email}
                                            </div>
                                            <div className="text-muted extra-small d-flex align-items-center gap-2 ms-4">
                                                Phone: {p.phone || 'N/A'}
                                            </div>
                                        </td>
                                        <td className="py-3">
                                            <div className="text-white small d-flex align-items-center gap-2 mb-1">
                                                <FiBriefcase style={{ color: 'var(--accent-primary)' }} /> {p.institute?.name || 'External'}
                                            </div>
                                            <div className="text-muted extra-small ms-4">{p.department?.name || 'General'}</div>
                                        </td>
                                        <td className="py-3">
                                            <Badge bg="transparent" className={`px-3 py-1 rounded-pill small border ${p.isGroupLeader ? 'border-warning text-warning' : ''}`} style={!p.isGroupLeader ? { borderColor: 'var(--accent-primary)', color: 'var(--accent-primary)' } : {}}>
                                                {p.isGroupLeader ? 'TEAM LEAD' : 'OPERATIVE'}
                                            </Badge>
                                        </td>
                                        <td className="text-end px-4 py-3">
                                            <div className="d-flex justify-content-end gap-2">
                                                <Button variant="outline-primary" size="sm" className="btn-edit-action" onClick={() => handleOpenModal(p)}>
                                                    <FiEdit2 />
                                                </Button>
                                                <Button variant="outline-danger" size="sm" className="btn-delete-action" onClick={() => handleDelete(p._id)}>
                                                    <FiTrash2 />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="6" className="text-center py-5 text-muted">
                                            No participant records found in current sector.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </Table>
                    </div>
                )}
            </div>

            {/* Participant Modal */}
            <Modal show={showModal} onHide={() => setShowModal(false)} centered size="lg" contentClassName="glass-modal">
                <Modal.Header closeButton className="border-bottom border-white border-opacity-10 px-4 py-3">
                    <Modal.Title className="fw-bold text-white h4 mb-0">
                        {editMode ? 'Modify Registry Profile' : 'Enroll New Operative'}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="p-4">
                    <Form className="dark-form">
                        <Row className="g-4">
                            <Col md={12}>
                                <Form.Group>
                                    <Form.Label>Legal Name</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="e.g. John Doe"
                                        value={formData.fullName}
                                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label>Communication Link (Email)</Form.Label>
                                    <Form.Control
                                        type="email"
                                        placeholder="user@frolic.com"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label>Contact Number (Phone)</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="+1 234 567 890"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label>Base Institute</Form.Label>
                                    <Form.Select
                                        value={formData.institute}
                                        onChange={(e) => handleInstituteChange(e.target.value)}
                                    >
                                        <option value="">Select Institute</option>
                                        {institutes.map(inst => <option key={inst._id} value={inst._id}>{inst.name}</option>)}
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label>Assigned Department</Form.Label>
                                    <Form.Select
                                        value={formData.department}
                                        onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                                    >
                                        <option value="">Select Department</option>
                                        {departments.map(dept => <option key={dept._id} value={dept._id}>{dept.name}</option>)}
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                        </Row>
                        <div className="mt-4 p-3 rounded-3 bg-white bg-opacity-5 border border-white border-opacity-10">
                            <Form.Check
                                type="checkbox"
                                id="leader-toggle"
                                label="Designate as Fleet/Group Leader"
                                checked={formData.isGroupLeader}
                                onChange={(e) => setFormData({ ...formData, isGroupLeader: e.target.checked })}
                                className="custom-check text-white fw-bold"
                            />
                        </div>
                        {errors.general && (
                            <Alert variant="danger" className="mt-4 border-danger border-opacity-20 text-danger bg-danger bg-opacity-10 py-2 small">
                                <FiArrowLeft className="me-2" /> {errors.general}
                            </Alert>
                        )}
                    </Form>
                </Modal.Body>
                <Modal.Footer className="border-top border-white border-opacity-10 p-4">
                    <Button variant="transparent" className="text-muted fw-bold" onClick={() => setShowModal(false)}>ABORT</Button>
                    <Button className="btn-primary px-4 fw-bold" onClick={handleSave}>
                        {editMode ? 'UPDATE RECORD' : 'COMMIT ENROLLMENT'}
                    </Button>
                </Modal.Footer>
            </Modal>

        </Container>
    );
};

export default ParticipantList;
