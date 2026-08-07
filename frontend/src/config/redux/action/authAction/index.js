import { createAsyncThunk } from "@reduxjs/toolkit";
import clientServer, { getWithBody } from "@/config/index.jsx";

const getToken = () => localStorage.getItem("token");

export const loginUser = createAsyncThunk(
  "user/login",
  async (user, thunkAPI) => {
    try {
      const response = await clientServer.post("/login", {
        email: user.email,
        password: user.password,
      });
      if (response.data.token) {
        localStorage.setItem("token", response.data.token);
        return thunkAPI.fulfillWithValue(response.data.token);
      }
      return thunkAPI.rejectWithValue({ message: "token not provided" });
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

export const registerUser = createAsyncThunk(
  "user/register",
  async (user, thunkAPI) => {
    try {
      const request = await clientServer.post("/register", {
        username: user.username,
        password: user.password,
        email: user.email,
        name: user.name,
      });
      return thunkAPI.fulfillWithValue(request.data);
    } catch (err) {
      return thunkAPI.rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

export const fetchUserProfile = createAsyncThunk(
  "user/fetchProfile",
  async (_, thunkAPI) => {
    try {
      const token = getToken();
      if (!token) return thunkAPI.rejectWithValue({ message: "Not logged in" });
      const response = await getWithBody("/get_user_and_profile", { token });
      return thunkAPI.fulfillWithValue(response.data.userProfile);
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

export const updateUserProfile = createAsyncThunk(
  "user/updateUser",
  async (newUserData, thunkAPI) => {
    try {
      const token = getToken();
      const response = await clientServer.post("/user_update", { token, ...newUserData });
      return thunkAPI.fulfillWithValue(response.data);
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

export const updateProfileData = createAsyncThunk(
  "user/updateProfileData",
  async (newProfileData, thunkAPI) => {
    try {
      const token = getToken();
      const response = await clientServer.post("/update_profile_data", { token, ...newProfileData });
      return thunkAPI.fulfillWithValue(response.data);
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

export const updateProfilePicture = createAsyncThunk(
  "user/updateProfilePicture",
  async (file, thunkAPI) => {
    try {
      const token = getToken();
      const formData = new FormData();
      formData.append("token", token);
      formData.append("profilePicture", file);
      const response = await clientServer.post("/update_profile_picture", formData);
      return thunkAPI.fulfillWithValue({ message: response.data.message, profilePicture: file.name });
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

export const fetchAllUsers = createAsyncThunk(
  "user/fetchAllUsers",
  async (_, thunkAPI) => {
    try {
      const response = await clientServer.get("/user/get_all_users");
      return thunkAPI.fulfillWithValue(response.data.allUsersProfile);
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

export const sendConnectionRequest = createAsyncThunk(
  "user/sendConnectionRequest",
  async (connectionId, thunkAPI) => {
    try {
      const token = getToken();
      const response = await clientServer.post("/send_connection_request", { token, connectionId });
      return thunkAPI.fulfillWithValue({ message: response.data.message, connectionId });
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

export const fetchSentRequests = createAsyncThunk(
  "user/fetchSentRequests",
  async (_, thunkAPI) => {
    try {
      const token = getToken();
      const response = await getWithBody("/getConnectionsRequests", { token });
      return thunkAPI.fulfillWithValue(response.data.connections);
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

export const fetchReceivedRequests = createAsyncThunk(
  "user/fetchReceivedRequests",
  async (_, thunkAPI) => {
    try {
      const token = getToken();
      const response = await getWithBody("/user_connection_request", { token });
      return thunkAPI.fulfillWithValue(response.data.requests);
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

export const fetchMyConnections = createAsyncThunk(
  "user/fetchMyConnections",
  async (_, thunkAPI) => {
    try {
      const token = getToken();
      const response = await getWithBody("/my_connections", { token });
      return thunkAPI.fulfillWithValue(response.data.connections);
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

export const acceptConnectionRequest = createAsyncThunk(
  "user/acceptConnectionRequest",
  async ({ requestId, action_type }, thunkAPI) => {
    try {
      const token = getToken();
      const response = await clientServer.post("/accept_connection_request", {
        token,
        requestId,
        action_type,
      });
      return thunkAPI.fulfillWithValue({ message: response.data.message, requestId, action_type });
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);