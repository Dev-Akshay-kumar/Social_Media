import express from "express";
import { commentPost, constCheckConnectionStatus, delete_comment_of_user, deletePost, get_all_comments_by_postId, getAllPosts,increment_likes } from "../controllers/posts.controller.js";
import {createPost} from "../controllers/posts.controller.js";
import multer from "multer";
const router = express.Router();

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads/");
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const upload = multer({ storage });

router.get("/", constCheckConnectionStatus);
router.post("/post", upload.single("media"), createPost);
router.get("/posts", getAllPosts);
router.post("/delete_post", deletePost);
router.post("/comment", commentPost);
router.post("/get_comments", get_all_comments_by_postId);
router.post("/delete_comment", delete_comment_of_user);
router.post("/increment_post_likes", increment_likes);
export default router;
