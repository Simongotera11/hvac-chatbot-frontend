# HVAC Assistant - Frontend

A React-based chat interface for the HVAC Assistant AI system with authentication and session management.

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Backend API running on `http://localhost:5000`

## Installation

1. **Navigate to the frontend directory:**
   ```bash
   cd frontend/hvac-chat-bot
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Make sure the required packages:**
   ```bash
   npm install react-router-dom lucide-react
   ```

## Configuration

The Vite development server proxies `/api` to the local backend at `http://127.0.0.1:5000`. Production builds use `https://hvac-backend.azurewebsites.net/api/v1`. Both modes select the endpoint automatically.


## Running the App

### Development Mode


```bash
npm run dev
```

The app will open at `http://localhost:5173` (Vite).
