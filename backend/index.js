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

const PORT = process.env.PORT || 8080;


const start = async () => {

    await mongoose.connect('mongodb+srv://akshaymahato699_db_user:1Lm6Vw2N2OtFNcpE@cluster0.d4yrxih.mongodb.net/?appName=Cluster0');
    console.log('Connected to MongoDB');

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}
start();
