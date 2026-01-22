import express from 'express';
import {
    getAllParticipants,
    getParticipantById,
    updateParticipant,
    removeParticipantFromGroup
} from '../controllers/participantController.js';
import { protect, coordinatorOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
    .get(getAllParticipants);

router.route('/:id')
    .get(getParticipantById)
    .put(protect, coordinatorOnly, updateParticipant)
    .delete(protect, coordinatorOnly, removeParticipantFromGroup);

export default router;
