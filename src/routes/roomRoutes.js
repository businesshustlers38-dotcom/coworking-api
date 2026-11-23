import { Router } from 'express';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { listRooms, createRoom, updateRoom, deleteRoom } from '../controllers/roomController.js';

const router = Router();

router.use(authenticate);                       

router.get('/', listRooms);                    
router.post('/', requireAdmin, createRoom);     
router.put('/:id', requireAdmin, updateRoom);
router.delete('/:id', requireAdmin, deleteRoom);

export default router;