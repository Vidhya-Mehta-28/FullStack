import express from 'express';
import {
    getDepartments,
    getDepartmentById,
    createDepartment,
    updateDepartment,
    deleteDepartment
} from '../controllers/departmentController.js';
import { getDepartmentEvents } from '../controllers/eventController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
    .get(getDepartments)
    .post(protect, adminOnly, createDepartment);

router.route('/:id')
    .get(getDepartmentById)
    .put(protect, adminOnly, updateDepartment)
    .delete(protect, adminOnly, deleteDepartment);

// Nested route for events within a department
router.get('/:id/events', getDepartmentEvents);

export default router;
