import React, { useState, useEffect } from 'react';
import { Table, Button, Container, Modal, Form, Spinner, Alert, Badge, Row, Col } from 'react-bootstrap';
import { FiPlus, FiEdit2, FiTrash2, FiUser, FiMail, FiLayers, FiBriefcase, FiArrowLeft } from 'react-icons/fi';
import api from '../utils/api';

const DepartmentList = () => {
    const [showModal, setShowModal] = useState(false);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [institutes, setInstitutes] = useState([]);
    const [formData, setFormData] = useState({ name: '', hod: '', contactEmail: '', institute: '' });
    const [editMode, setEditMode] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const [errors, setErrors] = useState({});

    const fetchData = async () => {
        try {
            setLoading(true);
            const [deptRes, instRes] = await Promise.all([
                api.get('/departments'),
                api.get('/institutes')
            ]);

            if (deptRes.data.success) {
                setDepartments(deptRes.data.data.departments || deptRes.data.data);
            }
            if (instRes.data.success) {
                setInstitutes(instRes.data.data.institutes || instRes.data.data);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch infrastructure data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const validate = () => {
        const newErrors = {};
        if (!formData.name.trim()) newErrors.name = "Designation required";
        if (!formData.hod.trim()) newErrors.hod = "Commanding officer required";
        if (!formData.contactEmail.trim()) newErrors.contactEmail = "Communication link required";
        if (!formData.institute) newErrors.institute = "Base institute required";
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
                res = await api.put(`/departments/${selectedId}`, formData);
            } else {
                res = await api.post('/departments', formData);
            }

            if (res.data.success) {
                setShowModal(false);
                setFormData({ name: '', hod: '', contactEmail: '', institute: '' });
                setEditMode(false);
                fetchData();
            } else {
                setErrors({ general: res.data.message });
            }
        } catch (err) {
            setErrors({ general: err.response?.data?.message || 'Transaction aborted' });
        }
    };

    const handleOpenModal = (dept = null) => {
        setErrors({});
        if (dept) {
            setFormData({
                name: dept.name,
                hod: dept.hod || '',
                contactEmail: dept.contactEmail || '',
                institute: dept.institute?._id || dept.institute
            });
            setEditMode(true);
            setSelectedId(dept._id);
        } else {
            setFormData({ name: '', hod: '', contactEmail: '', institute: '' });
            setEditMode(false);
        }
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Decommission this department? This will impact dependent event protocols.')) {
            try {
                await api.delete(`/departments/${id}`);
                fetchData();
            } catch (err) {
                alert(err.response?.data?.message || 'Decommissioning failed');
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
                    <Badge bg="transparent" className="border border-opacity-25 px-3 py-2 mb-3 rounded-pill text-uppercase fw-bold ls-1" style={{ color: 'var(--accent-primary)', borderColor: 'var(--accent-primary)' }}>
                        Infrastructural Matrix
                    </Badge>
                    <h1 className="fw-bold display-5 mb-1 text-white">Academic <span className="text-gradient">Divisions</span></h1>
                    <p className="text-white opacity-75 mb-0">Overseeing departmental nodes and administrative hierarchies.</p>
                </div>
                <Button className="btn-primary d-flex align-items-center gap-2 px-4 shadow-lg border-0" onClick={() => handleOpenModal()}>
                    <FiPlus /> INITIALIZE DIVISION
                </Button>
            </div>

            <div className="glass-panel p-0 overflow-hidden border-0 mb-4">
                {loading ? (
                    <div className="text-center w-100 py-5">
                        <Spinner animation="grow" style={{ color: 'var(--accent-primary)' }} />
                        <p className="mt-4 text-muted fw-bold text-uppercase small ls-2">Accessing terminal nodes...</p>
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
                                    <th className="px-4 py-4">Node</th>
                                    <th className="py-4">Designation</th>
                                    <th className="py-4">Parent Affiliate</th>
                                    <th className="py-4">Commanding Officer</th>
                                    <th className="text-end px-4 py-4">Control</th>
                                </tr>
                            </thead>
                            <tbody>
                                {departments.length > 0 ? departments.map((dept, index) => (
                                    <tr key={dept._id}>
                                        <td className="px-4 py-3 text-muted fw-bold">D-{index + 1}</td>
                                        <td className="py-3">
                                            <div className="d-flex align-items-center gap-3">
                                                <div className="p-2 bg-opacity-10 rounded-3" style={{ border: '1px solid rgba(255,255,255,0.05)', background: 'rgba(191, 122, 255, 0.1)', color: 'var(--accent-primary)' }}>
                                                    <FiLayers size={18} />
                                                </div>
                                                <div className="text-white fw-bold">{dept.name}</div>
                                            </div>
                                        </td>
                                        <td className="py-3">
                                            <div className="text-white small d-flex align-items-center gap-2">
                                                <FiBriefcase style={{ color: 'var(--accent-primary)' }} /> {dept.institute?.name || 'N/A'}
                                            </div>
                                        </td>
                                        <td className="py-3">
                                            <div className="text-muted small d-flex align-items-center gap-2 mb-1">
                                                <FiUser style={{ color: 'var(--accent-primary)' }} /> {dept.hod || 'Undesignated'}
                                            </div>
                                            <div className="text-muted extra-small ms-4 d-flex align-items-center gap-1">
                                                <FiMail size={12} style={{ color: 'var(--accent-secondary)' }} /> {dept.contactEmail || 'No link'}
                                            </div>
                                        </td>
                                        <td className="text-end px-4 py-3">
                                            <div className="d-flex justify-content-end gap-2">
                                                <Button variant="outline-primary" size="sm" className="btn-edit-action" onClick={() => handleOpenModal(dept)}>
                                                    <FiEdit2 />
                                                </Button>
                                                <Button variant="outline-danger" size="sm" className="btn-delete-action" onClick={() => handleDelete(dept._id)}>
                                                    <FiTrash2 />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="5" className="text-center py-5 text-muted">
                                            No active departmental divisions identified.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </Table>
                    </div>
                )}
            </div>

            {/* Department Modal */}
            <Modal show={showModal} onHide={handleClose} centered contentClassName="glass-modal">
                <Modal.Header closeButton className="border-bottom border-white border-opacity-10 px-4 py-3">
                    <Modal.Title className="fw-bold text-white h4 mb-0">
                        {editMode ? 'Refine Division Profile' : 'Configure New Division'}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="p-4">
                    <Form className="dark-form">
                        <Row className="g-4">
                            <Col md={12}>
                                <Form.Group>
                                    <Form.Label>Division Designation</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="e.g. Computer Science"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        isInvalid={!!errors.name}
                                    />
                                    <Form.Control.Feedback type="invalid">{errors.name}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                            <Col md={12}>
                                <Form.Group>
                                    <Form.Label>Base Institute Affiliate</Form.Label>
                                    <Form.Select
                                        value={formData.institute}
                                        onChange={(e) => setFormData({ ...formData, institute: e.target.value })}
                                        isInvalid={!!errors.institute}
                                    >
                                        <option value="">Select Parent Affiliate</option>
                                        {institutes.map(inst => (
                                            <option key={inst._id} value={inst._id}>{inst.name}</option>
                                        ))}
                                    </Form.Select>
                                    <Form.Control.Feedback type="invalid">{errors.institute}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label>Head of Division (HOD)</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="Full Name"
                                        value={formData.hod}
                                        onChange={(e) => setFormData({ ...formData, hod: e.target.value })}
                                        isInvalid={!!errors.hod}
                                    />
                                    <Form.Control.Feedback type="invalid">{errors.hod}</Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label>Communication Link (Email)</Form.Label>
                                    <Form.Control
                                        type="email"
                                        placeholder="dept@university.edu"
                                        value={formData.contactEmail}
                                        onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                                        isInvalid={!!errors.contactEmail}
                                    />
                                    <Form.Control.Feedback type="invalid">{errors.contactEmail}</Form.Control.Feedback>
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
                        {editMode ? 'UPDATE DIVISION' : 'INITIALIZE DIVISION'}
                    </Button>
                </Modal.Footer>
            </Modal>

        </Container>
    );
};

export default DepartmentList;
