import Post from "../models/posts.model.js";
import User from "../models/user.model.js";
export const constCheckConnectionStatus = async (req, res) => {
    res.status(200).json({ message: "Connection status checked successfully" });
};


export const createPost = async (req, res) => {
    const { token } = req.body;
    try {
        const user = await User.findOne({ token: token });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        const post = new Post({
            userId: user._id,
            body: req.body.body,
            media: req.file != undefined ? req.file.filename : "",
            fileType: req.file != undefined ? req.file.mimetype.split('/')[1] : "",
        });
        await post.save();
        res.status(201).json({ message: "Post created successfully", post });
    } catch (error) {
        res.status(500).json({ message: "Error creating post", error: error.message });
    }
}

export const getAllPosts = async (req, res) => {
    try {
        const posts = await Post.find().populate("userId", "name username profilePicture");
        res.status(200).json({ message: "Posts fetched successfully", posts });
    } catch (error) {
        res.status(500).json({ message: "Error fetching posts", error: error.message });
    }
}

export const deletePost = async (req, res) => {
    const { token, postId } = req.body;
    try {
        const user = await User.findOne({ token: token }).select("_id");
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        const post = await Post.findOne({ _id: postId });
        if (!post) {
            return res.status(404).json({ message: "Post not found" });
        }
        if (post.userId.toString() !== user._id.toString()) {
            return res.status(403).json({ message: "You are not authorized to delete this post" });
        }
        await Post.deleteOne({ _id: postId });
        res.status(200).json({ message: "Post deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting post", error: error.message });
    }
}

export const commentPost = async (req, res) => {
    const { token, postId, comment } = req.body;
    try {
        const user = await User.findOne({
            token
                : token
        }).select("_id");
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        const post = await Post.findOne({ _id: postId });
        if (!post) {
            return res.status(404).json({ message: "Post not found" });
        }
        const newComment = {
            userId: user._id,
            postId: postId,
            comment: comment,
        }

        await newComment.save();
        res.status(200).json({ message: "Comment added successfully" });
    }
    catch (error) {
        res.status(500).json({ message: "Error adding comment", error: error.message });
    }
}
export const get_all_comments_by_postId = async (req, res) => {
    const { postId } = req.body;
    try{
        const post = await Post.findOne({ _id: postId });
        if (!post) {
            return res.status(404).json({ message: "Post not found" });
        }  
        res.status(200).json({ comments: post.comments });
    } catch (error) {
        res.status(500).json({ message: "Error fetching comments", error: error.message });
    }
}
export const delete_comment_of_user = async (req, res) => {
    const { token, comment_id } = req.body;
    try {
        const user = await User.findOne({ token: token }).select("_id");
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        const comment =await Comment.findOne({ _id: comment_id });
        if (!comment) {
            return res.status(404).json({ message: "Comment not found" });
        }
        if (comment.userId.toString() !== user._id.toString()) {
            return res.status(403).json({ message: "You are not authorized to delete this comment" });
        }
        await Comment.deleteOne({ _id: comment_id });
        res.status(200).json({ message: "Comment deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting comment", error: error.message });
    }
}

export const increment_likes = async (req, res) => {
    const {  postId } = req.body;
    try {
        const post = await Post.findOne({ _id: postId });
        if (!post) {
            return res.status(404).json({ message: "Post not found" });
        }
        post.likes += 1;
        await post.save();
        res.status(200).json({ message: "Likes incremented successfully", likes: post.likes });
    } catch (error) {
        res.status(500).json({ message: "Error incrementing likes", error: error.message });
    }
}
