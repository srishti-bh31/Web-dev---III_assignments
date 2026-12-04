# Lab 4 – Secure Connect and Communication Platform

A basic backend implementation for Web Dev III Lab 4.

## Features
- Signup with bcrypt password hashing
- Login with JWT token generation
- Protected profile and Notes API
- Role-based admin route (new accounts are `user` by default)
- Notes CRUD with per-user ownership
- JWT-protected Socket.IO real-time chat
- Node.js EventEmitter events for registration and note creation
- Environment variables using dotenv

## Requirements
- Node.js (LTS recommended)
- MongoDB running locally, or a MongoDB connection string
- Postman for API testing

## Setup
1. Open this folder in VS Code.
2. Open the terminal in this folder.
3. Install packages:
   ```bash
   npm install
   ```
4. Copy `.env.example` to `.env` and set a long private `JWT_SECRET`.
5. Make sure MongoDB is running. The default connection is `mongodb://127.0.0.1:27017`.
6. Start the server:
   ```bash
   npm start
   ```
7. Open `http://localhost:5000` to check the server.

## API endpoints
All request bodies should use JSON.

| Method | URL | Purpose | Auth |
|---|---|---|---|
| POST | `/api/auth/signup` | Create account | No |
| POST | `/api/auth/login` | Login and get JWT | No |
| GET | `/api/auth/profile` | Protected profile | Bearer token |
| GET | `/api/auth/admin` | Example RBAC route | Admin token |
| GET | `/api/notes` | List your notes | Bearer token |
| POST | `/api/notes` | Create note | Bearer token |
| PUT | `/api/notes/:id` | Update your note | Bearer token |
| DELETE | `/api/notes/:id` | Delete your note | Bearer token |

### Signup JSON
```json
{ "username": "Aditi", "email": "aditi@example.com", "password": "pass1234" }
```
### Login JSON
```json
{ "email": "aditi@example.com", "password": "pass1234" }
```
Copy the token from the login response. In Postman choose Authorization → Bearer Token and paste it for protected API calls.

### Create note JSON
```json
{ "title": "My first note", "content": "This is my first secure note." }
```

## Socket.IO chat
Connect a Socket.IO client to `http://localhost:5000` and pass the JWT as handshake auth:
```js
const socket = io('http://localhost:5000', { auth: { token: 'PASTE_JWT_HERE' } });
socket.emit('joinRoom', 'general');
socket.emit('chatMessage', { room: 'general', text: 'Hello everyone!' });
socket.on('chatMessage', (message) => console.log(message));
```
The server authenticates the socket using JWT. Open two clients to see messages broadcast in real time.

## Notes
- This is a teaching-lab implementation, not a production deployment.
- Signup deliberately assigns the `user` role; a user cannot make themselves admin by sending a role field.
- For a classroom demo, create an admin account by changing that user's `role` to `admin` in the MongoDB `users` collection.
- The assignment permits MongoDB / a preferred database. This project uses the official MongoDB Node.js driver to connect to MongoDB.
- The Socket.IO chat broadcasts to a room; join the room before sending messages.
