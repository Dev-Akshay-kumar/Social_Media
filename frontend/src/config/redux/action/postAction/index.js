import { createAsyncThunk } from "@reduxjs/toolkit";
import clientServer from "@/config/index.jsx";

const getToken = () => localStorage.getItem("token");

export const fetchAllPosts = createAsyncThunk(
  "post/fetchAllPosts",
  async (_, thunkAPI) => {
    try {
      const token = getToken();
      const response = await clientServer.get("/posts", { params: { token } });
      return thunkAPI.fulfillWithValue(response.data.posts);
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

export const createPost = createAsyncThunk(
  "post/createPost",
  async ({ body, media }, thunkAPI) => {
    try {
      const token = getToken();
      const formData = new FormData();
      formData.append("token", token);
      formData.append("body", body);
      if (media) formData.append("media", media);
      const response = await clientServer.post("/post", formData);
      return thunkAPI.fulfillWithValue(response.data.post);
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

export const deletePost = createAsyncThunk(
  "post/deletePost",
  async (postId, thunkAPI) => {
    try {
      const token = getToken();
      const response = await clientServer.post("/delete_post", { token, postId });
      return thunkAPI.fulfillWithValue({ message: response.data.message, postId });
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

export const likePost = createAsyncThunk(
  "post/likePost",
  async (postId, thunkAPI) => {
    try {
      const token = getToken();
      const response = await clientServer.post("/increment_post_likes", { postId, token });
      return thunkAPI.fulfillWithValue({ postId, likes: response.data.likes, liked: response.data.liked });
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

export const fetchComments = createAsyncThunk(
  "post/fetchComments",
  async (postId, thunkAPI) => {
    try {
      const response = await clientServer.post("/get_comments", { postId });
      return thunkAPI.fulfillWithValue({ postId, comments: response.data.comments });
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

export const addComment = createAsyncThunk(
  "post/addComment",
  async ({ postId, comment }, thunkAPI) => {
    try {
      const token = getToken();
      const response = await clientServer.post("/comment", { token, postId, comment });
      return thunkAPI.fulfillWithValue({ postId, comment: response.data.comment });
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

export const deleteComment = createAsyncThunk(
  "post/deleteComment",
  async ({ postId, comment_id }, thunkAPI) => {
    try {
      const token = getToken();
      const response = await clientServer.post("/delete_comment", { token, comment_id });
      return thunkAPI.fulfillWithValue({ message: response.data.message, postId, comment_id });
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);