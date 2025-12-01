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

1. **Update API endpoint** (if your backend is not on localhost:5000):
   
   Open `src/services/api.js` and update:
   ```javascript
   const API_BASE_URL = 'http://localhost:5000/api/v1';
   ```

2. **Ensure Tailwind CSS is configured** (see `tailwind.config.js`):
   ```javascript
   export default {
     content: [
       "./src/**/*.{js,jsx,ts,tsx}",
     ],
     theme: {
       extend: {},
     },
     plugins: [],
   }
   ```

3. **Verify `src/index.css` includes Tailwind:**
   ```css
   @tailwind base;
   @tailwind components;
   @tailwind utilities;
   ```

## Running the App

### Development Mode


```bash
npm run dev
```

The app will open at `http://localhost:5173` (Vite).
