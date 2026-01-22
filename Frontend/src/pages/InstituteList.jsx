import React, { useState, useEffect } from 'react';
import { Table, Button, Container, Modal, Form, Spinner, Alert, Badge, Row, Col } from 'react-bootstrap';
import { FiPlus, FiEdit2, FiTrash2, FiMapPin, FiPhone, FiHome, FiArrowLeft } from 'react-icons/fi';
import api from '../utils/api';

const InstituteList = () => {
    const [showModal, setShowModal] = useState(false);
    const [institutes, setInstitutes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [formData, setFormData] = useState({ name: '', location: '', contact: '' });
    const [editMode, setEditMode] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const [errors, setErrors] = useState({});

    const fetchInstitutes = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/institutes');
            if (data.success) {
                setInstitutes(data.data.institutes || data.data);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to sync institute registry.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInstitutes();
    }, []);

    const validate = () => {
        const newErrors = {};
        if (!formData.name.trim()) newErrors.name = "Organization name required";
        if (!formData.location.trim()) newErrors.location = "Geographic coordinates required";
        if (!formData.contact.trim()) newErrors.contact = "Communication link required";
        return newErrors;
    };

    const handleSave = async () => {
        const validationErrors = validate();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        try {
            let res;
            if (editMode) {
                res = await api.put(`/institutes/${selectedId}`, formData);
            } else {
                res = await api.post('/institutes', formData);
            }

            if (res.data.success) {
                setShowModal(false);
                setFormData({ name: '', location: '', contact: '' });
                setEditMode(false);
                fetchInstitutes();
            } else {
                setErrors({ general: res.data.message });
            }
        } catch (err) {
            setErrors({ general: err.response?.data?.message || 'Protocol aborted' });
        }
    };

    const handleOpenModal = (inst = null) => {
        setErrors({});
        if (inst) {
            setFormData({ name: inst.name, location: inst.location, contact: inst.contact });
            setEditMode(true);
            setSelectedId(inst._id);
        } else {
            setFormData({ name: '', location: '', contact: '' });
            setEditMode(false);
        }
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Sever ties with this institute? Dependent data nodes may be destabilized.')) {
            try {
                await api.delete(`/institutes/${id}`);
                fetchInstitutes();
            } catch (err) {
                alert(err.response?.data?.message || 'Severance failed');
            }
        }
    };

    const handleClose = () => {
        setShowModal(false);
        setEditMode(false);
        setErrors({});
    };

    return (
        <Container fluid className="py-4 animate-fade-in">
            <div className="d-flex justify-content-between align-items-end mb-5 gap-4 flex-wrap">
                <div>
                    <Badge bg="transparent" className="border border-opacity-25 px-3 py-2 mb-3 rounded-pill text-uppercase fw-bold ls-1" style={{ color: 'var(--accent-secondary)', borderColor: 'var(--accent-secondary)' }}>
                        Institutional Grid
                    </Badge>
                    <h1 className="fw-bold display-5 mb-1 text-white">Base <span className="text-gradient">Organizations</span></h1>
                    <p className="text-white opacity-75 mb-0">Architecting the network of participating collegiate entities.</p>
                </div>
                <Button className="btn-primary d-flex align-items-center gap-2 px-4 shadow-lg border-0" onClick={() => handleOpenModal()}>
                    <FiPlus /> REGISTER INSTITUTE
                </Button>
            </div>

            <div className="glass-panel p-0 overflow-hidden border-0 mb-4">
                {loading ? (
                    <div className="text-center w-100 py-5">
                        <Spinner animation="grow" style={{ color: 'var(--accent-primary)' }} />
                        <p className="mt-4 text-muted fw-bold text-uppercase small ls-2">Scanning organizational nodes...</p>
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
                                    <th className="px-4 py-4">Serial</th>
                                    <th className="py-4">Organization Identity</th>
                                    <th className="py-4">Grid Coordinates</th>
                                    <th className="py-4">Comm Line</th>
                                    <th className="text-end px-4 py-4">Command</th>
                                </tr>
                            </thead>
                            <tbody>
                                {institutes.length > 0 ? institutes.map((inst, index) => (
                                    <tr key={inst._id}>
                                        <td className="px-4 py-3 text-muted fw-bold">#{index + 1}</td>
                                        <td className="py-3">
                                            <div className="d-flex align-items-center gap-3">
                                                <div className="p-2 bg-opacity-10 rounded-3" style={{ border: '1px solid rgba(255,255,255,0.05)', background: 'rgba(191, 122, 255, 0.1)', color: 'var(--accent-primary)' }}>
                                                    <FiHome size={18} />
                                                </div>
                                                <div className="text-white fw-bold">{inst.name}</div>
                                            </div>
                                        </td>
                                        <td className="py-3">
                                            <div className="text-muted small d-flex align-items-center gap-2">
                                                <FiMapPin style={{ color: 'var(--accent-primary)' }} /> {inst.location}
                                            </div>
                                        </td>
                                        <td className="py-3">
                                            <div className="text-muted small d-flex align-items-center gap-2">
                                                <FiPhone style={{ color: 'var(--accent-primary)' }} /> {inst.contact}
                                            </div>
                                        </td>
                                        <td className="text-end px-4 py-3">
                                            <div className="d-flex justify-content-end gap-2">
                                                <Button variant="outline-primary" size="sm" className="btn-edit-action" onClick={() => handleOpenModal(inst)}>
                                                    <FiEdit2 />
                                                </Button>
                                                <Button variant="outline-danger" size="sm" className="btn-delete-action" onClick={() => handleDelete(inst._id)}>
                                                    <FiTrash2 />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="5" className="text-center py-5 text-muted">
                                            No organizational nodes detected in memory.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </Table>
                    </div>
                )}
            </div>

            {/* Institute Modal */}
            <Modal show={showModal} onHide={handleClose} centered contentClassName="glass-modal">
                <Modal.Header closeButton className="border-bottom border-white border-opacity-10 px-4 py-3">
                    <Modal.Title className="fw-bold text-white h4 mb-0">
                        {editMode ? 'Refine Node Profile' : 'Configure New Institute'}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="p-4">
                    <Form className="dark-form">
                        <Form.Group className="mb-4">
                            <Form.Label>Organization Designation</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="e.g. Stanford University"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                isInvalid={!!errors.name}
                            />
                            <Form.Control.Feedback type="invalid">{errors.name}</Form.Control.Feedback>
                        </Form.Group>
                        <Row className="g-4">
                            <Col md={12}>
                                <Form.Group>
                                    <Form.Label>Deployment Location (Address)</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="Geographic location"
                                        value={formData.location}
                                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                        isInvalid={!!errors.location}
                                    />
                                    <Form.Control.Feedback type="invalid">{errors.location}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                            <Col md={12}>
                                <Form.Group>
                                    <Form.Label>Operational Contact (Phone/Email)</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="Comm link identifier"
                                        value={formData.contact}
                                        onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                                        isInvalid={!!errors.contact}
                                    />
                                    <Form.Control.Feedback type="invalid">{errors.contact}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        </Row>
                        {errors.general && (
                            <Alert variant="danger" className="mt-4 border-danger border-opacity-20 text-danger bg-danger bg-opacity-10 py-2 small">
                                <FiArrowLeft className="me-2" /> {errors.general}
                            </Alert>
                        )}
                    </Form>
                </Modal.Body>
                <Modal.Footer className="border-top border-white border-opacity-10 p-4">
                    <Button variant="transparent" className="text-muted fw-bold" onClick={handleClose}>ABORT</Button>
                    <Button className="btn-primary px-4 fw-bold" onClick={handleSave}>
                        {editMode ? 'UPDATE NODE' : 'DEPLOY PROTOCOL'}
                    </Button>
                </Modal.Footer>
            </Modal>

        </Container>
    );
};

export default InstituteList;
