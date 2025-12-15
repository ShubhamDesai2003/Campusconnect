import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

// Initial state
const initialState = {
  friends: [],
  friendRequests: [],
  searchResults: [],
  loading: false,
  searchLoading: false,
  error: null
};

// Async thunks
export const searchUsers = createAsyncThunk(
  'friends/searchUsers',
  async (query, { rejectWithValue }) => {
    try {
      const response = await api.get(`/users/search?q=${encodeURIComponent(query)}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to search users');
    }
  }
);

export const fetchFriends = createAsyncThunk(
  'friends/fetchFriends',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/users/friends');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch friends');
    }
  }
);

export const fetchFriendRequests = createAsyncThunk(
  'friends/fetchFriendRequests',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/users/friend-requests');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch friend requests');
    }
  }
);

export const sendFriendRequest = createAsyncThunk(
  'friends/sendFriendRequest',
  async (userId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/users/friend-request/${userId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to send friend request');
    }
  }
);

export const respondToFriendRequest = createAsyncThunk(
  'friends/respondToFriendRequest',
  async ({ requestId, action }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/users/friend-request/${requestId}/${action}`);
      return { ...response.data, requestId, action };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to respond to friend request');
    }
  }
);

export const removeFriend = createAsyncThunk(
  'friends/removeFriend',
  async (friendId, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/users/friend/${friendId}`);
      return { ...response.data, friendId };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to remove friend');
    }
  }
);

// Slice
const friendsSlice = createSlice({
  name: 'friends',
  initialState,
  reducers: {
    clearSearchResults: (state) => {
      state.searchResults = [];
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Search Users
      .addCase(searchUsers.pending, (state) => {
        state.searchLoading = true;
        state.error = null;
      })
      .addCase(searchUsers.fulfilled, (state, action) => {
        state.searchLoading = false;
        state.searchResults = action.payload.users || [];
      })
      .addCase(searchUsers.rejected, (state, action) => {
        state.searchLoading = false;
        state.error = action.payload;
      })

      // Fetch Friends
      .addCase(fetchFriends.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFriends.fulfilled, (state, action) => {
        state.loading = false;
        state.friends = action.payload.friends || [];
      })
      .addCase(fetchFriends.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch Friend Requests
      .addCase(fetchFriendRequests.fulfilled, (state, action) => {
        state.friendRequests = action.payload.requests || [];
      })

      // Send Friend Request
      .addCase(sendFriendRequest.fulfilled, (state, action) => {
        // Remove user from search results after sending request
        state.searchResults = state.searchResults.filter(
          user => user._id !== action.meta.arg
        );
      })

      // Respond to Friend Request
      .addCase(respondToFriendRequest.fulfilled, (state, action) => {
        const { requestId, action: responseAction } = action.payload;
        
        // Remove request from list
        const request = state.friendRequests.find(req => req._id === requestId);
        state.friendRequests = state.friendRequests.filter(req => req._id !== requestId);
        
        // If accepted, add to friends list
        if (responseAction === 'accept' && request) {
          state.friends.push(request.user);
        }
      })

      // Remove Friend
      .addCase(removeFriend.fulfilled, (state, action) => {
        state.friends = state.friends.filter(
          friend => friend._id !== action.payload.friendId
        );
      });
  }
});

export const { clearSearchResults, clearError } = friendsSlice.actions;
export default friendsSlice.reducer;