import React, { useState } from 'react'
import styles from './styles.module.css'
import { useRouter } from 'next/router'
import { useDispatch, useSelector } from 'react-redux'
import { deletePost, likePost, fetchComments } from '@/config/redux/action/postAction'
import { mediaUrl } from '@/config/index.jsx'
import { timeAgo } from '@/utils/index.js'
import CommentSectionComponent from '@/components/commentSection'

export default function PostCardComponent({ post }) {
    const router = useRouter();
    const dispatch = useDispatch();
    const { userProfile } = useSelector((state) => state.auth);
    const [showComments, setShowComments] = useState(false);

    const myId = userProfile?.user?._id || userProfile?.userId?._id;
    const isMine = myId && post.userId && String(post.userId._id) === String(myId);

    const toggleComments = () => {
        const next = !showComments;
        setShowComments(next);
        if (next) dispatch(fetchComments(post._id));
    };

    const isVideo = ["mp4", "webm", "ogg", "mov"].includes(post.fileType);

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <img
                    className={styles.avatar}
                    src={mediaUrl(post.userId?.profilePicture || "defaultProfile.png")}
                    alt="avatar"
                    onClick={() => router.push(`/user/${post.userId?._id}`)}
                />
                <div className={styles.userInfo} onClick={() => router.push(`/user/${post.userId?._id}`)}>
                    <p className={styles.name}>{post.userId?.name || "Unknown"}</p>
                    <p className={styles.username}>@{post.userId?.username || ""}</p>
                </div>
                <p className={styles.time}>{timeAgo(post.createdAt)}</p>
                {isMine && (
                    <span className={styles.delete} onClick={() => dispatch(deletePost(post._id))}>Delete</span>
                )}
            </div>
            {post.body && <p className={styles.body}>{post.body}</p>}
            {post.media && (
                isVideo ? (
                    <video className={styles.media} src={mediaUrl(post.media)} controls />
                ) : (
                    <img className={styles.media} src={mediaUrl(post.media)} alt="post media" />
                )
            )}
            <div className={styles.actions}>
                <div className={`${styles.action} ${post.liked ? styles.likedAction : ""}`} onClick={() => dispatch(likePost(post._id))}>
                    <span className={`${styles.actionIcon} ${post.liked ? styles.likedIcon : ""}`}>{post.liked ? "Liked" : "Like"}</span>
                    <span className={styles.count}>{post.likes || 0}</span>
                </div>
                <div className={styles.action} onClick={toggleComments}>
                    <span className={styles.actionIcon}>{showComments ? "Hide" : "Comment"}</span>
                </div>
            </div>
            {showComments && <CommentSectionComponent postId={post._id} />}
        </div>
    )
}