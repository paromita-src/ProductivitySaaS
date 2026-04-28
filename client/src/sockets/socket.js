import { io } from 'socket.io-client';
import { socketTaskAdded, socketTaskUpdated, socketTaskDeleted, getTasks } from '../features/tasks/taskSlice';

let socket;

export const initSocket = (store) => {
  if (socket) return;

  const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  socket = io(SOCKET_URL);

  // When auth changes or initializes, join room
  const state = store.getState();
  if (state.auth.user) {
    socket.emit('join', state.auth.user._id);
  }

  socket.on('taskCreated', (task) => {
    store.dispatch(socketTaskAdded(task));
    store.dispatch(getTasks()); // Re-fetch to apply fresh priority calculations based on server time
  });

  socket.on('taskUpdated', (task) => {
    store.dispatch(socketTaskUpdated(task));
    store.dispatch(getTasks());
  });

  socket.on('taskDeleted', (taskId) => {
    store.dispatch(socketTaskDeleted(taskId));
    store.dispatch(getTasks());
  });

  return socket;
};

export const joinRoom = (userId) => {
  if (socket) {
    socket.emit('join', userId);
  }
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
