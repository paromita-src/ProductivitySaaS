# Real-Time Productivity Management System

A production-ready Full Stack Web Application (MERN + Redux + Socket.io) for managing tasks dynamically.

## Features
- Real-time task syncing with Socket.io
- Dynamic priority engine based on deadlines
- Productivity analytics dashboard
- JWT Authentication
- Clean and responsive UI using Tailwind CSS v4

## Setup Instructions

### Option 1: Docker Compose (Recommended)

1. Make sure you have [Docker](https://docs.docker.com/get-docker/) and Docker Compose installed.
2. Create a `.env` file in the root directory and add your MongoDB Atlas connection string:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/productivity_app?retryWrites=true&w=majority
   ```
3. From the root directory, run:
   ```bash
   docker-compose up --build -d
   ```
4. The application will be available at:
   - Frontend: http://localhost
   - Backend API: http://localhost:5000

To stop the containers:
```bash
docker-compose down
```

### Option 2: Manual Setup

#### 1. Backend Setup
1. Navigate to the `server` directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Make sure MongoDB is running locally on `mongodb://localhost:27017/productivity_app` or update the `.env` file.
4. Create a `.env` file in the `server` directory with the following variables:
   ```
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/productivity_app
   JWT_SECRET=supersecretjwtkey_12345
   ```
5. Start the backend server:
   ```bash
   npm run dev
   # Server will run on http://localhost:5000
   ```

#### 2. Frontend Setup
1. Open a new terminal and navigate to the `client` directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the frontend development server:
   ```bash
   npm run dev
   # Client will run on http://localhost:5173 (or another port provided by Vite)
   ```

### Usage
- Register a new account.
- Add tasks, set deadlines.
- The priority engine will automatically sort them based on the due dates.
- Open the app in two different browsers with the same account to see real-time Socket.io updates in action!
