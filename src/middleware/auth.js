import jwt from 'jsonwebtoken';

export function authenticate(req, res, next) {
  const header = req.get('Authorization') ?? '';   
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Token saknas' });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET); 
    next();
  } catch {
    return res.status(401).json({ error: 'Ogiltig eller utgången token' });
  }
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'Admin') {
    return res.status(403).json({ error: 'Endast admin' });
  }
  next();
}