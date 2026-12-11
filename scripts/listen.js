import { io } from 'socket.io-client';

const API = process.env.API_URL ?? 'http://localhost:3000';
const [username, password] = process.argv.slice(2);

// Här Loggar man in för att få en token, precis som en riktig klient
const res = await fetch(`${API}/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username, password }),
});
const { token, error } = await res.json();
if (!token) {
  console.log('Inloggning misslyckades:', error);
  process.exit(1);
}

const socket = io(API, { auth: { token } });
socket.on('connect', () => console.log(`${username} lyssnar på notifieringar...`));
socket.on('connect_error', (err) => console.log('Socket-fel:', err.message));
socket.onAny((event, data) => console.log('🔔', event, JSON.stringify(data)));