import express from 'express';
const router = express.Router();
import { getUsers, updateUser, deleteUser, updateUserProfile, createUser } from '../controllers/userController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

router.route('/profile').put(protect, updateUserProfile);
router.route('/')
    .get(protect, authorize('admin', 'organizer'), getUsers)
    .post(protect, authorize('admin'), createUser);
router.route('/:id')
    .put(protect, authorize('admin'), updateUser)
    .delete(protect, authorize('admin'), deleteUser);

export default router;
