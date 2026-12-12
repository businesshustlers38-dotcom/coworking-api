# Coworking API

Backend för en bokningsplattform för en coworking space. Användare kan registrera sig, logga in och boka rum. Administratörer hanterar rum, användare och alla bokningar.

**Live:** https://DIN-URL.onrender.com

**Obs:** Appen körs på Renders gratisnivå och somnar efter 15 minuters inaktivitet. Första anropet efter vila kan ta ungefär en minut.

## Teknik

- Node.js + Express 5 (ES modules)
- MongoDB Atlas + Mongoose
- JWT (jsonwebtoken) + bcryptjs (ren JavaScript-implementation av bcrypt, fungerar utan kompilering på Windows)
- Deploy: Render

## Kör lokalt

```bash
git clone https://github.com/businesshustlers38-dotcom/coworking-api.git
cd coworking-api
npm install
```

Skapa en `.env` i roten:

```
MONGODB_URI=mongodb+srv://<användare>:<lösenord>@<kluster>/coworking
JWT_SECRET=<lång slumpmässig sträng>
PORT=3000
```

Starta:

```bash
npm run dev
```

## Struktur

```
src/
├── server.js          start, middleware och rutter
├── config/db.js       anslutning till MongoDB
├── models/            User, Room, Booking (Mongoose-scheman)
├── controllers/       logiken för varje resurs
├── routes/            vilka URL:er som går till vilken controller
└── middleware/        logger, auth (JWT + roller), felhantering
```

## Autentisering

Skyddade rutter kräver headern:

```
Authorization: Bearer <token>
```

Token fås från `POST /login` och gäller i 1 timme. Rollen (`User` eller `Admin`) ligger i token. Admin skapas genom att ändra `role` direkt i databasen; ingen kan göra sig själv till admin via API:et.

## API

### Auth

| Metod | URL | Body | Svar |
|---|---|---|---|
| POST | `/register` | `{ "username", "password" }` | 201 användare · 400 saknas fält · 409 upptaget |
| POST | `/login` | `{ "username", "password" }` | 200 `{ token }` · 401 fel uppgifter |

### Rum

| Metod | URL | Behörighet | Body | Svar |
|---|---|---|---|---|
| GET | `/rooms` | inloggad | – | 200 lista |
| POST | `/rooms` | Admin | `{ "name", "capacity", "type" }` | 201 · 400 · 403 |
| PUT | `/rooms/:id` | Admin | `{ "name", "capacity", "type" }` | 200 · 400 · 404 |
| DELETE | `/rooms/:id` | Admin | – | 204 · 404 |

`type` måste vara `workspace` eller `conference`.

**Designval:** `GET /rooms` är öppen för alla inloggade (inte bara Admin), eftersom användare behöver se rummen för att kunna boka.

### Bokningar

| Metod | URL | Behörighet | Body | Svar |
|---|---|---|---|---|
| GET | `/bookings` | inloggad | – | User: egna · Admin: alla |
| POST | `/bookings` | inloggad | `{ "roomId", "startTime", "endTime" }` | 201 · 400 · 404 · 409 |
| PUT | `/bookings/:id` | ägare eller Admin | valfria fält av ovan | 200 · 400 · 403 · 409 |
| DELETE | `/bookings/:id` | ägare eller Admin | – | 204 · 403 · 404 |

Tider anges i ISO-format, t.ex. `2026-12-20T09:00:00Z`.

**Bokningsregler:**

- `startTime` måste vara före `endTime`, och inte i det förflutna → annars 400
- Två bokningar krockar om `befintlig.start < ny.slut` och `befintlig.slut > ny.start` → 409
- En bokning som slutar 11:00 krockar inte med en som börjar 11:00
- `PUT` tillåter att bara de fält som ska ändras skickas (fungerar som PATCH)

## Statuskoder

| Kod | Betyder |
|---|---|
| 200 / 201 / 204 | OK / skapad / borttagen |
| 400 | ogiltig data (validering, datum, id) |
| 401 | token saknas eller ogiltig |
| 403 | inloggad men saknar behörighet |
| 404 | resursen finns inte |
| 409 | konflikt (upptaget användarnamn, dubbelbokning) |
| 500 | serverfel (detaljer loggas bara på servern) |

## Loggning och felhantering

- Varje förfrågan loggas (metod + URL)
- En central `errorHandler` gör om valideringsfel till 400 och loggar oväntade fel på servern, utan att visa detaljer för klienten

## Ej implementerat

[Uppdateras innan inlämning.]
