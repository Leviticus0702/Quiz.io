# Quiz.IO

A real-time multiplayer quiz game built with React and Node.js featuring WebSocket connections for live gameplay.

## Academic Context

This project was developed as part of the Bachelor of Science in Computer Science program at Stellenbosch University.

While this was a **group project**, this repository contains the components and contributions I was personally responsible for, including system design and implementation.

## Features

- **Real-time Multiplayer**: Play with friends in real-time using WebSocket connections
- **Category-based Questions**: Choose from various quiz categories
- **Live Leaderboards**: Track scores and rankings during gameplay
- **User Profiles**: Create accounts and track your quiz history
- **Admin Dashboard**: Manage questions, categories, and matches
- **Responsive Design**: Works on desktop and mobile devices

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- PostgreSQL database on host system

### Installation

1. **Clone the repository**

2. **Install server dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Install client dependencies**
   ```bash
   cd ../client
   npm install
   ```

3. **Install database dependencies**
   ```bash
   cd ../database
   npm install
   ```

4. **Set up environment variables**
   
   Create `.env` files in both server and client directories:
  Note you can change the hosts from localhost to 0.0.0.0 if you want to access it from other devices on the same network.

   **Server (.env):**
   ```env
   PORT=5000
   JWT_SECRET=your_jwt_secret_here
   DB_HOST=localhost
   DB_USER=your_db_user
   DB_PASSWORD=your_db_password
   DB_NAME=quiz_io
   ```
   
   **Client (.env):**
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   REACT_APP_WS_URL=ws://localhost:5000
   ```

### Running the Application

1. **Start the application**
  ```bash
   npm run preview
  ```

2. **Access the application**
   - Open your browser to `http://localhost:5173` (or the port specified by Vite)
   - Register an account or log in
   - Create or join a quiz match!

## How to Play

1. **Create Account**: Register with username and password
2. **Create Match**: Set up a new quiz game with categories and settings
3. **Invite Friends**: Share the match code with other players
4. **Play**: Answer questions in real-time and compete for the highest score
5. **View Results**: Check final rankings and match history

## Tech Stack

### Frontend
- **React** - User interface
- **SCSS** - Styling
- **React Router** - Navigation
- **WebSocket** - Real-time communication

### Backend
- **Node.js** - Server runtime
- **Express** - Web framework
- **Socket.IO** - WebSocket connections
- **JWT** - Authentication
- **PostgreSQL** - Database

## Project Structure

```
quiz-io/
├── client/               # React frontend
│   ├── src/
│   │   ├── components/   # Reusable components
│   │   ├── pages/        # Page components
│   │   ├── hooks/        # Custom React hooks
│   │   ├── services/     # API services
│   │   └── styles/       # SCSS stylesheets
├── server/               # Node.js backend
│   ├── routes/           # API routes
│   ├── middleware/       # Express middleware
│   ├── models/           # Database models
│   └── websocket/        # WebSocket handlers
└── README.md
```

## Features in Detail

### Real-time Gameplay
- Live question delivery
- Simultaneous answer submission
- Real-time score updates
- Player connection status

### Admin Features
- Question management
- Category administration
- Match monitoring
- User management

**Enjoy playing Quiz.IO! 🎮**
