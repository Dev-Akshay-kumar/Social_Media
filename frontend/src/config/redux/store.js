
// steps for state management in Redux:
// submit action
// handle action to its reducer
// register here -> reducer
import authReducer from "./reducer/authReducer/index.js";
const { configureStore } = require("@reduxjs/toolkit");

const store = configureStore({
  reducer: {
    auth:authReducer,
  },
});
export default store;
