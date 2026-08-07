import authReducer from "./reducer/authReducer/index.js";
import postReducer from "./reducer/postReducer/index.js";
const { configureStore } = require("@reduxjs/toolkit");

const store = configureStore({
  reducer: {
    auth: authReducer,
    post: postReducer,
  },
});
export default store;