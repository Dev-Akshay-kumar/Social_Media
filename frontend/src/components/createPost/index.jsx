import React, { useState } from 'react'
import styles from './styles.module.css'
import { useDispatch, useSelector } from 'react-redux'
import { createPost } from '@/config/redux/action/postAction'
import { mediaUrl } from '@/config/index.jsx'

export default function CreatePostComponent() {
    const dispatch = useDispatch();
    const { userProfile } = useSelector((state) => state.auth);
    const [body, setBody] = useState("");
    const [media, setMedia] = useState(null);
    const [preview, setPreview] = useState("");
    const [posting, setPosting] = useState(false);

    const avatar = userProfile?.user?.profilePicture || userProfile?.userId?.profilePicture || "defaultProfile.png";
    const name = userProfile?.user?.name || userProfile?.userId?.name || "You";
    const currPost = userProfile?.currPost || "";

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setMedia(file);
        setPreview(URL.createObjectURL(file));
    };

    const handleSubmit = async () => {
        if (!body.trim() && !media) return;
        setPosting(true);
        await dispatch(createPost({ body, media }));
        setPosting(false);
        setBody("");
        setMedia(null);
        setPreview("");
    };

    return (
        <div className={styles.container}>
            <div className={styles.topRow}>
                <img className={styles.avatar} src={mediaUrl(avatar)} alt="avatar" />
                <div className={styles.inputBox}>
                    <input
                        className={styles.input}
                        type="text"
                        placeholder={`What's on your mind, ${name}?`}
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") handleSubmit(); }}
                    />
                </div>
            </div>
            {preview && (
                <div className={styles.preview}>
                    <img src={preview} alt="preview" />
                    <span className={styles.removePreview} onClick={() => { setMedia(null); setPreview(""); }}>x</span>
                </div>
            )}
            <div className={styles.bottomRow}>
                <label className={styles.mediaButton}>
                    <input type="file" accept="image/*,video/*" onChange={handleFileChange} hidden />
                    Media
                </label>
                <div className={`${styles.postButton} ${(!body.trim() && !media) ? styles.disabled : ""}`} onClick={handleSubmit}>
                    {posting ? "Posting..." : "Post"}
                </div>
            </div>
            {currPost && <p className={styles.headline}>{currPost}</p>}
        </div>
    )
}