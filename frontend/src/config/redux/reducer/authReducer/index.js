import { createSlice } from "@reduxjs/toolkit";
import { loginUser, registerUser } from "@/config/redux/action/authAction/index.js";

console.log(loginUser, registerUser);
const initialState = {
    user:[],
    isLoading: false,
    isError: false,
    isSuccess: false,
    LoggedIn: false,
    message: "",
    profileFetched: false,
    connections:[],
    connectionRequest:[],
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        reset: () => initialState,
        handleLoginUser: (state, action) => {
            state.message ="hello";
        },
        emptyMessage:(state)=>{
            state.message=""
        }
    },
    extraReducers: (builder) => {
        builder
        .addCase(loginUser.pending, (state) => {
            state.isLoading = true;
            state.message = "knocking the door ...";
        })
        .addCase(loginUser.fulfilled, (state, action) => {
            state.isLoading = false;
            state.isError = false;
            state.isSuccess = true;
            state.LoggedIn = true;
            state.message = "welcome back";
        })
        .addCase(loginUser.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.message = action.payload;
        })
        .addCase(registerUser.pending, (state) => {
            state.isLoading = true;
            state.message = "registering user ...";
        })
        .addCase(registerUser.fulfilled, (state, action) => {
            state.isLoading = false;
            state.isError = false;
            state.isSuccess = true;
            state.LoggedIn = true;
            state.message = {
                message:"Successfully Register, Please Login in"
            };
        })
        .addCase(registerUser.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.message = action.payload;
        })
    }
});

export const {reset,emptyMessage}=authSlice.actions;

export default authSlice.reducer;
