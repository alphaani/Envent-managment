import express from 'express';
const router = express.Router();
import { registerForEvent, getMyRegistrations, getAllRegistrations, getEventParticipants, updatePaymentStatus, getOrganizerRegistrations, acceptRegistration, rejectRegistration, requestInfoRegistration, deleteRegistration } from '../controllers/registrationController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

// All routes are protected
router.use(protect);

router.post('/', registerForEvent);
router.get('/', authorize('admin'), getAllRegistrations);
router.get('/my', getMyRegistrations);
router.get('/organizer', authorize('organizer', 'admin'), getOrganizerRegistrations);
router.get('/event/:eventId', authorize('organizer', 'admin'), getEventParticipants);
router.put('/:id/accept', authorize('organizer', 'admin'), acceptRegistration);
router.put('/:id/reject', authorize('organizer', 'admin'), rejectRegistration);
router.put('/:id/request-info', authorize('organizer', 'admin'), requestInfoRegistration);
router.route('/:id')
    .put(updatePaymentStatus)
    .delete(deleteRegistration);

export default router;
