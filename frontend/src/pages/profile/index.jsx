import UserLayout from "@/layout/UserLayout";
import styles from "./profile.module.css";

import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchUserProfile,
  updateUserProfile,
  updateProfileData,
  updateProfilePicture,
} from "@/config/redux/action/authAction";
import { fetchAllPosts } from "@/config/redux/action/postAction";
import { mediaUrl } from "@/config/index.jsx";
import clientServer from "@/config/index.jsx";
import { isLoggedIn } from "@/utils/index.js";
import PostCardComponent from "@/components/postCard";

export default function MyProfile() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { userProfile, isLoading } = useSelector((state) => state.auth);
  const { posts } = useSelector((state) => state.post);
  const fileInputRef = useRef(null);

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [currPost, setCurrPost] = useState("");
  const [pastWork, setPastWork] = useState([]);
  const [education, setEducation] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!isLoggedIn()) {
      router.push("/login");
      return;
    }
    dispatch(fetchUserProfile());
    dispatch(fetchAllPosts());
  }, [dispatch, router]);

  const myId = userProfile?.user?._id || userProfile?.userId?._id;
  const myPosts = (posts || []).filter((p) => String(p.userId?._id) === String(myId));

  const startEditing = () => {
    if (!userProfile) return;
    setName(userProfile.user?.name || "");
    setUsername(userProfile.user?.username || "");
    setEmail(userProfile.user?.email || "");
    setBio(userProfile.bio || "");
    setCurrPost(userProfile.currPost || "");
    setPastWork(userProfile.pastWork || []);
    setEducation(userProfile.education || []);
    setEditing(true);
  };

  const handleAvatarUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    dispatch(updateProfilePicture(file)).then(() => {
      dispatch(fetchUserProfile());
    });
  };

  const handleSave = async () => {
    await dispatch(updateUserProfile({ name, username, email }));
    await dispatch(updateProfileData({ bio, currPost, pastWork, education }));
    await dispatch(fetchUserProfile());
    setEditing(false);
  };

  const handleDownloadResume = async () => {
    try {
      const userId = userProfile?.user?._id || userProfile?.userId?._id;
      if (!userId) return;
      const response = await clientServer.get("/user/download_resume", { params: { id: userId } });
      window.open(mediaUrl(response.data.message), "_blank");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to generate resume");
    }
  };

  const updateWorkField = (index, field, value) => {
    const updated = [...pastWork];
    updated[index] = { ...updated[index], [field]: value };
    setPastWork(updated);
  };

  const updateEduField = (index, field, value) => {
    const updated = [...education];
    updated[index] = { ...updated[index], [field]: value };
    setEducation(updated);
  };

  if (isLoading && !userProfile) {
    return <UserLayout><p className={styles.hint}>Loading profile...</p></UserLayout>;
  }

  const avatar = userProfile?.user?.profilePicture || userProfile?.userId?.profilePicture || "defaultProfile.png";

  return (
    <UserLayout>
      <div className={styles.page}>
        <div className={styles.header}>
          <div className={styles.cover}></div>
          <div className={styles.headerRow}>
            <img className={styles.avatar} src={mediaUrl(avatar)} alt="avatar" />
            {!editing && (
              <>
                <div className={styles.headerInfo}>
                  <p className={styles.name}>{userProfile?.user?.name || "Your Name"}</p>
                  <p className={styles.headline}>{userProfile?.currPost || "No headline yet"}</p>
                  <p className={styles.meta}>@{userProfile?.user?.username} · {userProfile?.user?.email}</p>
                  <p className={styles.bio}>{userProfile?.bio || "No bio yet"}</p>
                </div>
                <div className={styles.headerActions}>
                  <div className={styles.actionButton} onClick={startEditing}>Edit Profile</div>
                  <div className={styles.actionButtonOutline} onClick={handleDownloadResume}>Download Resume</div>
                  <div className={styles.actionButtonOutline} onClick={() => fileInputRef.current.click()}>Change Photo</div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleAvatarUpload}
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {message && <p className={styles.message}>{message}</p>}

        {editing ? (
          <div className={styles.card}>
            <p className={styles.cardTitle}>Edit Profile</p>
            <div className={styles.formGrid}>
              <label className={styles.field}>
                Name
                <input className={styles.input} value={name} onChange={(e) => setName(e.target.value)} />
              </label>
              <label className={styles.field}>
                Username
                <input className={styles.input} value={username} onChange={(e) => setUsername(e.target.value)} />
              </label>
              <label className={styles.field}>
                Email
                <input className={styles.input} value={email} onChange={(e) => setEmail(e.target.value)} />
              </label>
              <label className={styles.field}>
                Current Position
                <input className={styles.input} value={currPost} onChange={(e) => setCurrPost(e.target.value)} placeholder="e.g. Senior Engineer at Google" />
              </label>
              <label className={styles.fieldFull}>
                Bio
                <textarea className={styles.textarea} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell people about yourself" />
              </label>
            </div>

            <div className={styles.section}>
              <p className={styles.cardTitle}>Past Work</p>
              {pastWork.map((work, index) => (
                <div key={index} className={styles.subRow}>
                  <input className={styles.input} placeholder="Company" value={work.company || ""} onChange={(e) => updateWorkField(index, "company", e.target.value)} />
                  <input className={styles.input} placeholder="Position" value={work.position || ""} onChange={(e) => updateWorkField(index, "position", e.target.value)} />
                  <input className={styles.inputSmall} type="number" placeholder="Years" value={work.years || ""} onChange={(e) => updateWorkField(index, "years", Number(e.target.value))} />
                  <span className={styles.remove} onClick={() => setPastWork(pastWork.filter((_, i) => i !== index))}>Remove</span>
                </div>
              ))}
              <div className={styles.addButton} onClick={() => setPastWork([...pastWork, { company: "", position: "", years: 0 }])}>+ Add Work</div>
            </div>

            <div className={styles.section}>
              <p className={styles.cardTitle}>Education</p>
              {education.map((edu, index) => (
                <div key={index} className={styles.subRow}>
                  <input className={styles.input} placeholder="School" value={edu.school || ""} onChange={(e) => updateEduField(index, "school", e.target.value)} />
                  <input className={styles.input} placeholder="Degree" value={edu.degree || ""} onChange={(e) => updateEduField(index, "degree", e.target.value)} />
                  <input className={styles.input} placeholder="Field of Study" value={edu.fieldOfStudy || ""} onChange={(e) => updateEduField(index, "fieldOfStudy", e.target.value)} />
                  <span className={styles.remove} onClick={() => setEducation(education.filter((_, i) => i !== index))}>Remove</span>
                </div>
              ))}
              <div className={styles.addButton} onClick={() => setEducation([...education, { school: "", degree: "", fieldOfStudy: "" }])}>+ Add Education</div>
            </div>

            <div className={styles.editActions}>
              <div className={styles.actionButton} onClick={handleSave}>Save</div>
              <div className={styles.actionButtonOutline} onClick={() => setEditing(false)}>Cancel</div>
            </div>
          </div>
        ) : (
          <div className={styles.card}>
            <p className={styles.cardTitle}>Experience</p>
            {(userProfile?.pastWork || []).length === 0 && <p className={styles.empty}>No work experience added</p>}
            {(userProfile?.pastWork || []).map((work, index) => (
              <div key={index} className={styles.listItem}>
                <p className={styles.listTitle}>{work.position || "Position"}</p>
                <p className={styles.listMeta}>{work.company || "Company"}{work.years ? ` · ${work.years} yrs` : ""}</p>
              </div>
            ))}
            <p className={styles.cardTitle}>Education</p>
            {(userProfile?.education || []).length === 0 && <p className={styles.empty}>No education added</p>}
            {(userProfile?.education || []).map((edu, index) => (
              <div key={index} className={styles.listItem}>
                <p className={styles.listTitle}>{edu.degree || "Degree"}</p>
                <p className={styles.listMeta}>{edu.school || "School"}{edu.fieldOfStudy ? ` · ${edu.fieldOfStudy}` : ""}</p>
              </div>
            ))}
          </div>
        )}

        <div className={styles.card}>
          <p className={styles.cardTitle}>My Posts ({myPosts.length})</p>
          {myPosts.length === 0 && <p className={styles.empty}>You haven&apos;t posted anything yet</p>}
          {myPosts.map((post) => (
            <div key={post._id} className={styles.myPost}>
              <PostCardComponent post={post} />
            </div>
          ))}
        </div>
      </div>
    </UserLayout>
  );
}