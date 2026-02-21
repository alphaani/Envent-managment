import express from 'express';
const router = express.Router();
import { getMenus, createMenu, updateMenu, deleteMenu } from '../controllers/menuController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

router.route('/')
    .get(protect, getMenus)
    .post(protect, authorize('admin'), createMenu);

router.route('/:id')
    .put(protect, authorize('admin'), updateMenu)
    .delete(protect, authorize('admin'), deleteMenu);

export default router;
