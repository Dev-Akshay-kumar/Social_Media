import { createSlice } from "@reduxjs/toolkit";
import {
  fetchAllPosts,
  createPost,
  deletePost,
  likePost,
  fetchComments,
  addComment,
  deleteComment,
} from "@/config/redux/action/postAction/index.js";

const getMessage = (payload) => {
  if (!payload) return "";
  if (typeof payload === "string") return payload;
  return payload?.message || "";
};

const initialState = {
  posts: [],
  comments: {},
  isLoading: false,
  isError: false,
  isSuccess: false,
  message: "",
};

const postSlice = createSlice({
  name: "post",
  initialState,
  reducers: {
    emptyMessage: (state) => {
      state.message = "";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllPosts.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchAllPosts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.posts = action.payload;
      })
      .addCase(fetchAllPosts.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = getMessage(action.payload) || "Failed to load posts";
      })
      .addCase(createPost.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createPost.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.posts = [action.payload, ...state.posts];
      })
      .addCase(createPost.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = getMessage(action.payload) || "Failed to create post";
      })
      .addCase(deletePost.fulfilled, (state, action) => {
        state.posts = state.posts.filter((p) => String(p._id) !== String(action.payload.postId));
      })
      .addCase(deletePost.rejected, (state, action) => {
        state.isError = true;
        state.message = getMessage(action.payload) || "Failed to delete post";
      })
      .addCase(likePost.fulfilled, (state, action) => {
        state.posts = state.posts.map((p) =>
          String(p._id) === String(action.payload.postId)
            ? { ...p, likes: action.payload.likes, liked: action.payload.liked }
            : p
        );
      })
      .addCase(likePost.rejected, (state, action) => {
        state.isError = true;
        state.message = getMessage(action.payload) || "Failed to like post";
      })
      .addCase(fetchComments.fulfilled, (state, action) => {
        state.comments[action.payload.postId] = action.payload.comments;
      })
      .addCase(fetchComments.rejected, (state, action) => {
        state.isError = true;
        state.message = getMessage(action.payload) || "Failed to load comments";
      })
      .addCase(addComment.fulfilled, (state, action) => {
        const list = state.comments[action.payload.postId] || [];
        state.comments[action.payload.postId] = [...list, action.payload.comment];
      })
      .addCase(addComment.rejected, (state, action) => {
        state.isError = true;
        state.message = getMessage(action.payload) || "Failed to add comment";
      })
      .addCase(deleteComment.fulfilled, (state, action) => {
        const list = state.comments[action.payload.postId] || [];
        state.comments[action.payload.postId] = list.filter(
          (c) => String(c._id) !== String(action.payload.comment_id)
        );
      })
      .addCase(deleteComment.rejected, (state, action) => {
        state.isError = true;
        state.message = getMessage(action.payload) || "Failed to delete comment";
      });
  },
});

export const { emptyMessage } = postSlice.actions;

export default postSlice.reducer;