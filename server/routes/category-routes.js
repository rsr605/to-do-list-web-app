import express from 'express';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../controllers/category-controller.js';
import { authenticate } from '../middleware/auth-middleware.js';

const router = express.Router();

router.get('/', authenticate, getCategories);
router.post('/', authenticate, createCategory);
router.put('/:id', authenticate, updateCategory);
router.delete('/:id', authenticate, deleteCategory);

export default router;