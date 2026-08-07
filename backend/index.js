import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import dns from "dns";
import postRotes from "./routes/posts.routes.js";
import userRotes from "./routes/users.rotes.js";
const app=express();

app.use(cors());
dotenv.config();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("uploads"));

dns.setServers(['8.8.8.8', '1.1.1.1']);

app.use("/", postRotes);
app.use("/", userRotes);

const PORT = process.env.PORT;


const start = async () => {

    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}
start();
