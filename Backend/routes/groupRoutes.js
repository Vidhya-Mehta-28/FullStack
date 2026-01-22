import express from 'express';
import {
    getAllGroups,
    getGroupById,
    updateGroup,
    deleteGroup
} from '../controllers/groupController.js';
import {
    getGroupParticipants,
    addParticipantToGroup
} from '../controllers/participantController.js';
import { protect, coordinatorOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
    .get(getAllGroups);

router.route('/:id')
    .get(getGroupById)
    .put(protect, coordinatorOnly, updateGroup)
    .delete(protect, coordinatorOnly, deleteGroup);

// Nested participant routes
router.get('/:groupId/participants', getGroupParticipants);
router.post('/:groupId/participants', protect, coordinatorOnly, addParticipantToGroup);

export default router;
