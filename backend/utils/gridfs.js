import mongoose from "mongoose";

const BUCKET_NAME = "media";

let bucket = null;

const getBucket = () => {
    if (!bucket && mongoose.connection.db) {
        bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
            bucketName: BUCKET_NAME,
        });
    }
    return bucket;
};

export const storeFile = async (buffer, { filename = "file", contentType = "application/octet-stream" } = {}) => {
    const stream = getBucket().openUploadStream(filename, { metadata: { contentType } });
    stream.end(buffer);
    return new Promise((resolve, reject) => {
        stream.on("finish", () => resolve(stream.id.toString()));
        stream.on("error", reject);
    });
};

export const getFileBuffer = async (id) => {
    const objectId = new mongoose.Types.ObjectId(id);
    const stream = getBucket().openDownloadStream(objectId);
    const chunks = [];
    return new Promise((resolve, reject) => {
        stream.on("data", (chunk) => chunks.push(chunk));
        stream.on("end", () => resolve(Buffer.concat(chunks)));
        stream.on("error", (err) => {
            if (err.code === "ENOENT") return resolve(null);
            reject(err);
        });
    });
};

export const streamFile = async (res, id) => {
    const objectId = new mongoose.Types.ObjectId(id);
    const stream = getBucket().openDownloadStream(objectId);
    return new Promise((resolve, reject) => {
        stream.on("file", (file) => {
            const contentType = file.metadata?.contentType || file.contentType || "application/octet-stream";
            res.setHeader("Content-Type", contentType);
            res.setHeader("Content-Length", file.length);
        });
        stream.on("error", (err) => {
            if (err.code === "ENOENT") return resolve(false);
            reject(err);
        });
        stream.pipe(res);
        stream.on("end", () => resolve(true));
    });
};

export const fileExists = async (id) => {
    const objectId = new mongoose.Types.ObjectId(id);
    const count = await getBucket().find({ _id: objectId }).limit(1).count();
    return count > 0;
};
