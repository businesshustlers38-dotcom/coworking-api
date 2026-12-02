import express from 'express';
import logger from './middleware/logger.js';
import { notFound, errorHandler } from './middleware/errors.js';
import { connectDB } from './config/db.js';  
import authRoutes from './routes/authRoutes.js';
import roomRoutes from './routes/roomRoutes.js';
const app = express();
import bookingRoutes from './routes/bookingRoutes.js';

app.use(logger);
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Coworking API körs' });
});

app.use(authRoutes);

app.use('/rooms', roomRoutes)
app.use('/bookings', bookingRoutes);
app.use(notFound);
app.use(errorHandler);


const port = process.env.PORT || 3000; 

await connectDB();                                 
app.listen(port, () => {                           
  console.log(`Servern körs på http://localhost:${port}`);
});