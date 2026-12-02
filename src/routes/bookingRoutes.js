import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  createBooking, listBookings, updateBooking, deleteBooking,
} from '../controllers/bookingController.js';

const router = Router();

router.use(authenticate);

router.get('/', listBookings);
router.post('/', createBooking);
router.put('/:id', updateBooking);
router.delete('/:id', deleteBooking);

export default router;