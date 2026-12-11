import { notify } from '../socket.js';
import Booking from '../models/Booking.js';
import Room from '../models/Room.js';

function validateTimes(start, end) {
  if (isNaN(start) || isNaN(end)) return 'Ogiltigt datumformat';
  if (start >= end) return 'startTime måste vara före endTime';
  if (start < new Date()) return 'Kan inte boka bakåt i tiden';
  return null;
}

function findConflict(roomId, start, end, excludeId) {
  const query = { roomId, startTime: { $lt: end }, endTime: { $gt: start } };
  if (excludeId) query._id = { $ne: excludeId };
  return Booking.findOne(query);
}

function canModify(booking, user) {
  return booking.userId.toString() === user.id || user.role === 'Admin';
}

export async function createBooking(req, res) {
  const { roomId, startTime, endTime } = req.body ?? {};
  if (!roomId || !startTime || !endTime) {
    return res.status(400).json({ error: 'roomId, startTime och endTime krävs' });
  }
  const start = new Date(startTime);
  const end = new Date(endTime);
  const timeError = validateTimes(start, end);
  if (timeError) return res.status(400).json({ error: timeError });

  const room = await Room.findById(roomId);
  if (!room) return res.status(404).json({ error: 'Rummet finns inte' });

  const conflict = await findConflict(roomId, start, end);
  if (conflict) return res.status(409).json({ error: 'Rummet är redan bokat den tiden' });

  const booking = await Booking.create({ roomId, userId: req.user.id, startTime: start, endTime: end });
  notify(booking.userId.toString(), 'booking:created', booking);
  res.status(201).json(booking);
}

export async function listBookings(req, res) {
  const filter = req.user.role === 'Admin' ? {} : { userId: req.user.id };
  const bookings = await Booking.find(filter)
    .populate('roomId', 'name type capacity')
    .populate('userId', 'username')
    .sort({ startTime: 1 });
  res.json(bookings);
}

export async function updateBooking(req, res) {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ error: 'Bokningen finns inte' });
  if (!canModify(booking, req.user)) {
    return res.status(403).json({ error: 'Du får bara ändra dina egna bokningar' });
  }
  const { roomId, startTime, endTime } = req.body ?? {};
  const newRoomId = roomId ?? booking.roomId;
  const start = startTime ? new Date(startTime) : booking.startTime;
  const end = endTime ? new Date(endTime) : booking.endTime;

  const timeError = validateTimes(start, end);
  if (timeError) return res.status(400).json({ error: timeError });

  if (roomId) {
    const room = await Room.findById(roomId);
    if (!room) return res.status(404).json({ error: 'Rummet finns inte' });
  }
  const conflict = await findConflict(newRoomId, start, end, booking._id);
  if (conflict) return res.status(409).json({ error: 'Rummet är redan bokat den tiden' });

  booking.roomId = newRoomId;
  booking.startTime = start;
  booking.endTime = end;
  await booking.save();
  notify(booking.userId.toString(), 'booking:updated', booking);
  res.json(booking);
}

export async function deleteBooking(req, res) {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ error: 'Bokningen finns inte' });
  if (!canModify(booking, req.user)) {
    return res.status(403).json({ error: 'Du får bara ta bort dina egna bokningar' });
  }
  await booking.deleteOne();
  notify(booking.userId.toString(), 'booking:deleted', { id: booking._id });
  res.status(204).end();
}