# Sliding Puzzle Game

A browser-based interactive sliding puzzle game built with Vue.js 3 and Node.js/Express. Features a global leaderboard system with MongoDB integration.

## Live Demo

- **Frontend**: [Deployed on Vercel/Netlify]
- **Backend API**: [Deployed on Render/Railway]

## Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Sliding Puzzle Mechanics**: Classic number sliding puzzle with solvable shuffle algorithm
- **3 Difficulty Levels**: Easy (3x3), Medium (4x4), Hard (5x5)
- **Timer & Move Counter**: Real-time tracking during gameplay
- **Scoring System**: Score calculation based on time, moves, and difficulty
- **Global Leaderboard**: Top 10 scores stored in MongoDB Atlas
- **Sound Effects**: Audio feedback for moves and win state (optional)
- **Win Detection**: Automatic detection when puzzle is solved

## Tech Stack

### Frontend
- Vue.js 3 with Composition API
- Vite (build tool)
- CSS3 with custom properties
- Responsive design

### Backend
- Node.js
- Express.js
- MongoDB Atlas (cloud database)
- Mongoose ODM

## Project Structure

```
puzzle/
├── client/                 # Vue.js frontend
│   ├── src/
│   │   ├── components/     # Vue components
│   │   │   ├── PuzzleGame.vue
│   │   │   └── Leaderboard.vue
│   │   ├── composables/    # Reusable logic
│   │   │   ├── usePuzzle.js
│   │   │   └── useApi.js
│   │   ├── App.vue
│   │   ├── main.js
│   │   └── style.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/                 # Node.js backend
│   ├── models/
│   │   └── Score.js
│   ├── routes/
│   │   └── scores.js
│   ├── index.js
│   ├── package.json
│   └── .env
│
└── README.md
```

## Local Setup

### Prerequisites
- Node.js (v18 or higher)
- MongoDB Atlas account (free tier)
- npm or yarn

### 1. Clone the Repository

```bash
git clone <repository-url>
cd puzzle
```

### 2. Setup Backend

```bash
cd server

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your MongoDB Atlas connection string
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/puzzle_game

# Start the server
npm start
```

The API will run on `http://localhost:3000`

### 3. Setup Frontend

```bash
cd client

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Start development server
npm run dev
```

The app will run on `http://localhost:5173`

## API Documentation

### Endpoints

#### GET `/api/scores`
Retrieve leaderboard scores.

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| difficulty | string | Filter by difficulty: `easy`, `medium`, `hard` |
| limit | number | Number of results (default: 10) |

**Response:**
```json
{
  "success": true,
  "count": 10,
  "difficulty": "easy",
  "scores": [
    {
      "_id": "...",
      "playerName": "John",
      "score": 8500,
      "time": 120,
      "moves": 45,
      "difficulty": "easy",
      "gridSize": 3,
      "date": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

#### POST `/api/scores`
Submit a new score.

**Request Body:**
```json
{
  "playerName": "John",
  "score": 8500,
  "time": 120,
  "moves": 45,
  "difficulty": "easy",
  "gridSize": 3
}
```

**Response:**
```json
{
  "success": true,
  "message": "Score submitted successfully",
  "score": { ... }
}
```

## Database Schema

### Score Collection

```javascript
{
  playerName: String,    // Player's name (max 50 chars)
  score: Number,         // Calculated score
  time: Number,          // Time in seconds
  moves: Number,         // Number of moves
  difficulty: String,    // 'easy', 'medium', or 'hard'
  gridSize: Number,      // 3, 4, or 5
  date: Date             // Auto-generated timestamp
}
```

## Deployment

### Frontend (Vercel)

1. Push code to GitHub
2. Connect repository to Vercel
3. Set build command: `cd client && npm run build`
4. Set output directory: `client/dist`
5. Add environment variable: `VITE_API_URL=<your-api-url>`

### Backend (Render)

1. Create new Web Service on Render
2. Connect your GitHub repository
3. Set build command: `cd server && npm install`
4. Set start command: `cd server && npm start`
5. Add environment variable: `MONGODB_URI=<your-mongodb-uri>`

### MongoDB Atlas Setup

1. Create free cluster at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Create database user and whitelist IP addresses
3. Get connection string and add to environment variables
4. Database and collections auto-create on first use

## Scoring Formula

```
Score = (gridSize² × 1000) - (time × 2) - (moves × 5)
```

- Higher difficulty = higher base score
- Faster completion = better score
- Fewer moves = better score

## Game Controls

| Action | Description |
|--------|-------------|
| Click tile | Move adjacent tile into empty space |
| Start Game | Begin a new shuffled puzzle |
| Restart | Reset current puzzle |
| Difficulty buttons | Switch between Easy/Medium/Hard |

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## License

MIT License

