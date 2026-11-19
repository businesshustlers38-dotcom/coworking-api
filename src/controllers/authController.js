import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function register(req, res) {
  const { username, password } = req.body ?? {};

  if (!username || !password) {
    return res.status(400).json({ error: 'username och password krävs' });
  }

  const existing = await User.findOne({ username });
  if (existing) {
    return res.status(409).json({ error: 'Användarnamnet är upptaget' });
  }

  const hashed = await bcrypt.hash(password, 10);           
  const user = await User.create({ username, password: hashed });
  

  res.status(201).json({ id: user._id, username: user.username, role: user.role });
}

export async function login(req, res) {
  const { username, password } = req.body ?? {};

  if (!username || !password) {
    return res.status(400).json({ error: 'username och password krävs' });
  }

  const user = await User.findOne({ username });
  const ok = user && (await bcrypt.compare(password, user.password));

  if (!ok) {
  
    return res.status(401).json({ error: 'Fel användarnamn eller lösenord' });
  }

  const token = jwt.sign(
    { id: user._id, role: user.role },  
    process.env.JWT_SECRET,            
    { expiresIn: '1h' },                  
  );

  res.json({ token });
}