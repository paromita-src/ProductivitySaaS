import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api/tasks/` : 'http://localhost:5000/api/tasks/';

const initialState = {
  tasks: [],
  isError: false,
  isSuccess: false,
  isLoading: false,
  message: '',
};

const getAuthHeaders = (thunkAPI) => {
  const token = thunkAPI.getState().auth.user.token;
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export const getTasks = createAsyncThunk('tasks/getAll', async (_, thunkAPI) => {
  try {
    const response = await axios.get(API_URL, getAuthHeaders(thunkAPI));
    return response.data;
  } catch (error) {
    const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
    return thunkAPI.rejectWithValue(message);
  }
});

export const createTask = createAsyncThunk('tasks/create', async (taskData, thunkAPI) => {
  try {
    const response = await axios.post(API_URL, taskData, getAuthHeaders(thunkAPI));
    return response.data;
  } catch (error) {
    const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
    return thunkAPI.rejectWithValue(message);
  }
});

export const updateTask = createAsyncThunk('tasks/update', async (taskData, thunkAPI) => {
  try {
    const { id, ...data } = taskData;
    const response = await axios.put(API_URL + id, data, getAuthHeaders(thunkAPI));
    return response.data;
  } catch (error) {
    const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
    return thunkAPI.rejectWithValue(message);
  }
});

export const deleteTask = createAsyncThunk('tasks/delete', async (id, thunkAPI) => {
  try {
    await axios.delete(API_URL + id, getAuthHeaders(thunkAPI));
    return id;
  } catch (error) {
    const message = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
    return thunkAPI.rejectWithValue(message);
  }
});

export const taskSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    reset: (state) => initialState,
    socketTaskAdded: (state, action) => {
      // Check if it already exists to prevent duplicate (if creator receives socket + api response)
      const exists = state.tasks.find(t => t._id === action.payload._id);
      if (!exists) {
        state.tasks.push(action.payload);
      }
    },
    socketTaskUpdated: (state, action) => {
      const index = state.tasks.findIndex(t => t._id === action.payload._id);
      if (index !== -1) {
        state.tasks[index] = action.payload;
      }
    },
    socketTaskDeleted: (state, action) => {
      state.tasks = state.tasks.filter(t => t._id !== action.payload);
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(getTasks.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getTasks.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.tasks = action.payload;
      })
      .addCase(getTasks.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      });
  },
});

export const { reset, socketTaskAdded, socketTaskUpdated, socketTaskDeleted } = taskSlice.actions;
export default taskSlice.reducer;
