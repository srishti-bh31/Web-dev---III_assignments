# Postman testing order
Base URL: `http://localhost:5000`

1. **Signup** — POST `/api/auth/signup`; Body → raw → JSON:
```json
{ "username": "Aditi", "email": "aditi@example.com", "password": "pass1234" }
```
2. **Login** — POST `/api/auth/login`:
```json
{ "email": "aditi@example.com", "password": "pass1234" }
```
Copy the returned token.
3. **Protected route without token** — GET `/api/notes`; expect `401` and `No token provided`.
4. **Create note** — POST `/api/notes`; Authorization → Bearer Token → paste token; JSON:
```json
{ "title": "My First Note", "content": "This is my first secure note." }
```
5. **Get notes** — GET `/api/notes`, same Bearer token.
6. **Update note** — PUT `/api/notes/NOTE_ID`; replace NOTE_ID with `_id` from create response:
```json
{ "title": "Updated Note", "content": "Updated note content." }
```
7. **Delete note** — DELETE `/api/notes/NOTE_ID`, same Bearer token.
8. **Profile** — GET `/api/auth/profile`, same Bearer token.
9. **Admin route** — GET `/api/auth/admin`. It returns 403 for a normal user. For the demo, change that test user's `role` to `admin` in MongoDB and log in again to get a token with the admin role.

For chat, use a Socket.IO client as shown in README.md. Postman HTTP requests alone do not demonstrate the Socket.IO chat events; use a Socket.IO client (or a small separate client script) and open two clients to see the broadcast.
