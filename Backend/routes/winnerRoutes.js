import express from 'express';
import {
    getAllWinners,
    getWinnerById,
    updateWinner,
    deleteWinner
} from '../controllers/winnerController.js';
import { protect, coordinatorOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
    .get(getAllWinners);

router.route('/:id')
    .get(getWinnerById)
    .put(protect, coordinatorOnly, updateWinner)
    .delete(protect, coordinatorOnly, deleteWinner);

export default router;
