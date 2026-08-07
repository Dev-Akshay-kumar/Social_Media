import React, { useState } from 'react'
import styles from './styles.module.css'
import { useDispatch, useSelector } from 'react-redux'
import { addComment, deleteComment } from '@/config/redux/action/postAction'
import { mediaUrl } from '@/config/index.jsx'
import { timeAgo } from '@/utils/index.js'

export default function CommentSectionComponent({ postId }) {
    const dispatch = useDispatch();
    const { comments } = useSelector((state) => state.post);
    const { userProfile } = useSelector((state) => state.auth);
    const [text, setText] = useState("");

    const postComments = comments[postId] || [];
    const myId = userProfile?.user?._id || userProfile?.userId?._id;

    const handleAdd = () => {
        if (!text.trim()) return;
        dispatch(addComment({ postId, comment: text }));
        setText("");
    };

    const handleDelete = (commentId) => {
        dispatch(deleteComment({ postId, comment_id: commentId }));
    };

    return (
        <div className={styles.container}>
            <div className={styles.inputRow}>
                <input
                    className={styles.input}
                    type="text"
                    placeholder="Write a comment..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") handleAdd(); }}
                />
                <div className={styles.sendButton} onClick={handleAdd}>Post</div>
            </div>
            {postComments.length > 0 && (
                <div className={styles.list}>
                    {postComments.map((comment) => (
                        <div key={comment._id} className={styles.comment}>
                            <img
                                className={styles.avatar}
                                src={mediaUrl(comment.userId?.profilePicture || "defaultProfile.png")}
                                alt="avatar"
                            />
                            <div className={styles.commentBody}>
                                <p className={styles.commentName}>
                                    {comment.userId?.name || "User"}
                                    <span className={styles.commentTime}>{timeAgo(comment.createdAt)}</span>
                                </p>
                                <p className={styles.commentText}>{comment.body}</p>
                            </div>
                            {myId && comment.userId && String(comment.userId._id) === String(myId) && (
                                <span className={styles.delete} onClick={() => handleDelete(comment._id)}>Delete</span>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}