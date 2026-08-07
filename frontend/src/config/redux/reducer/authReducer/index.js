import { createSlice } from "@reduxjs/toolkit";
import {
  loginUser,
  registerUser,
  fetchUserProfile,
  updateUserProfile,
  updateProfileData,
  updateProfilePicture,
  fetchAllUsers,
  sendConnectionRequest,
  fetchSentRequests,
  fetchReceivedRequests,
  fetchMyConnections,
  acceptConnectionRequest,
} from "@/config/redux/action/authAction/index.js";

const getMessage = (payload) => {
  if (!payload) return "";
  if (typeof payload === "string") return payload;
  return payload?.message || "";
};

const initialState = {
  userProfile: null,
  allUsers: [],
  sentRequests: [],
  receivedRequests: [],
  myConnections: [],
  loggedIn: false,
  isLoading: false,
  isError: false,
  isSuccess: false,
  message: "",
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    reset: () => initialState,
    markLoggedIn: (state) => {
      state.loggedIn = true;
    },
    logout: () => {
      localStorage.removeItem("token");
      return initialState;
    },
    emptyMessage: (state) => {
      state.message = "";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.message = "Signing in...";
      })
      .addCase(loginUser.fulfilled, (state) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.loggedIn = true;
        state.message = "welcome back";
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = getMessage(action.payload) || "Login failed";
      })
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.message = "registering user ...";
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.message = getMessage(action.payload) || "Successfully registered, Please Login in";
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = getMessage(action.payload) || "Registration failed";
      })
      .addCase(fetchUserProfile.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.userProfile = action.payload;
      })
      .addCase(fetchUserProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = getMessage(action.payload) || "Failed to fetch profile";
      })
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        state.message = getMessage(action.payload) || "User updated successfully";
      })
      .addCase(updateUserProfile.rejected, (state, action) => {
        state.isError = true;
        state.message = getMessage(action.payload) || "Update failed";
      })
      .addCase(updateProfileData.fulfilled, (state, action) => {
        state.message = getMessage(action.payload) || "Profile updated successfully";
      })
      .addCase(updateProfileData.rejected, (state, action) => {
        state.isError = true;
        state.message = getMessage(action.payload) || "Update failed";
      })
      .addCase(updateProfilePicture.fulfilled, (state, action) => {
        state.message = getMessage(action.payload) || "Profile picture updated";
      })
      .addCase(updateProfilePicture.rejected, (state, action) => {
        state.isError = true;
        state.message = getMessage(action.payload) || "Upload failed";
      })
      .addCase(fetchAllUsers.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchAllUsers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.allUsers = action.payload;
      })
      .addCase(fetchAllUsers.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = getMessage(action.payload) || "Failed to load users";
      })
      .addCase(sendConnectionRequest.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(sendConnectionRequest.fulfilled, (state, action) => {
        state.isLoading = false;
        state.message = getMessage(action.payload) || "Request sent";
        if (!state.sentRequests.some((r) => String(r.connectionId?._id || r.connectionId) === String(action.payload.connectionId))) {
          state.sentRequests.push({ connectionId: action.payload.connectionId, status_accepted: null });
        }
      })
      .addCase(sendConnectionRequest.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = getMessage(action.payload) || "Could not send request";
      })
      .addCase(fetchSentRequests.fulfilled, (state, action) => {
        state.sentRequests = action.payload || [];
      })
      .addCase(fetchSentRequests.rejected, (state, action) => {
        state.isError = true;
        state.message = getMessage(action.payload) || "Failed to load sent requests";
      })
      .addCase(fetchReceivedRequests.fulfilled, (state, action) => {
        state.receivedRequests = action.payload || [];
      })
      .addCase(fetchReceivedRequests.rejected, (state, action) => {
        state.isError = true;
        state.message = getMessage(action.payload) || "Failed to load requests";
      })
      .addCase(fetchMyConnections.fulfilled, (state, action) => {
        state.myConnections = action.payload || [];
      })
      .addCase(fetchMyConnections.rejected, (state, action) => {
        state.isError = true;
        state.message = getMessage(action.payload) || "Failed to load connections";
      })
      .addCase(acceptConnectionRequest.fulfilled, (state, action) => {
        state.message = getMessage(action.payload) || "Request updated";
        state.receivedRequests = state.receivedRequests.filter(
          (r) => String(r._id) !== String(action.payload.requestId)
        );
      })
      .addCase(acceptConnectionRequest.rejected, (state, action) => {
        state.isError = true;
        state.message = getMessage(action.payload) || "Failed to update request";
      });
  },
});

export const { reset, emptyMessage, logout, markLoggedIn } = authSlice.actions;

export default authSlice.reducer;