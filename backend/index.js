import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import dns from "dns";
import fs from "fs";
import postRotes from "./routes/posts.routes.js";
import userRotes from "./routes/users.rotes.js";
import { streamFile } from "./utils/gridfs.js";

dotenv.config();

const app=express();

const corsOrigin = (process.env.CORS_ORIGIN || "https://social-media-lyart-nine-88.vercel.app,http://localhost:3000")
    .split(",")
    .map((o) => o.trim());

app.use(cors({ origin: corsOrigin }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (!fs.existsSync("uploads")) fs.mkdirSync("uploads", { recursive: true });
app.use(express.static("uploads"));

dns.setServers(['8.8.8.8', '1.1.1.1']);

app.use("/", postRotes);
app.use("/", userRotes);

app.get("/:filename", async (req, res, next) => {
    const { filename } = req.params;
    if (!/^[a-f\d]{24}$/i.test(filename)) return next();
    try {
        const served = await streamFile(res, filename);
        if (!served) next();
    } catch (error) {
        next();
    }
});

const PORT = process.env.PORT;


const start = async () => {

    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}
start();
