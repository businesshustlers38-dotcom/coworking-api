import Room from '../models/Room.js';

export async function listRooms(req, res) {
  const rooms = await Room.find();
  res.json(rooms);
}

export async function createRoom(req, res) {
  const { name, capacity, type } = req.body ?? {};
  const room = await Room.create({ name, capacity, type });  
  res.status(201).json(room);
}

export async function updateRoom(req, res) {
  const { name, capacity, type } = req.body ?? {};
  const room = await Room.findByIdAndUpdate(
    req.params.id,
    { name, capacity, type },
    { new: true, runValidators: true },  
  );
  if (!room) return res.status(404).json({ error: 'Rummet finns inte' });
  res.json(room);
}

export async function deleteRoom(req, res) {
  const room = await Room.findByIdAndDelete(req.params.id);
  if (!room) return res.status(404).json({ error: 'Rummet finns inte' });
  res.status(204).end();
}