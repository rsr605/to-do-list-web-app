import express from 'express';
import { getTasks, createTask, updateTask, deleteTask, toggleComplete } from '../controllers/task-controller.js';
import { authenticate } from '../middleware/auth-middleware.js';

const router = express.Router();

router.get('/', authenticate, getTasks);
router.post('/', authenticate, createTask);
router.put('/:id', authenticate, updateTask);
router.delete('/:id', authenticate, deleteTask);
router.patch('/:id/complete', authenticate, toggleComplete);

export default router;