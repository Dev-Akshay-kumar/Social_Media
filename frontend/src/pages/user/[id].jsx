import UserLayout from "@/layout/UserLayout";
import styles from "./user.module.css";

import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAllUsers, sendConnectionRequest, fetchSentRequests, fetchMyConnections } from "@/config/redux/action/authAction";
import { mediaUrl } from "@/config/index.jsx";
import clientServer from "@/config/index.jsx";
import { isLoggedIn } from "@/utils/index.js";

export default function UserProfile() {
  const router = useRouter();
  const { id } = router.query;
  const dispatch = useDispatch();
  const { allUsers, sentRequests, myConnections, userProfile } = useSelector((state) => state.auth);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!isLoggedIn()) {
      router.push("/login");
      return;
    }
    dispatch(fetchAllUsers());
    dispatch(fetchSentRequests());
    dispatch(fetchMyConnections());
  }, [dispatch, router]);

  const user = id && allUsers.length > 0
    ? allUsers.find((u) => String(u.userId?._id) === String(id)) || null
    : null;

  const myId = userProfile?.user?._id || userProfile?.userId?._id;

  const requestSent = sentRequests.some(
    (r) => String(r.connectionId?._id || r.connectionId) === String(id)
  );

  const isConnected = myConnections.some((c) => String(c._id) === String(id));

  const handleConnect = () => {
    dispatch(sendConnectionRequest(id)).then((res) => {
      if (res.error) setMessage(res.payload?.message || "Could not send request");
      else dispatch(fetchSentRequests());
    });
  };

  const handleDownloadResume = async () => {
    try {
      const response = await clientServer.get("/user/download_resume", { params: { id } });
      window.open(mediaUrl(response.data.message), "_blank");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to generate resume");
    }
  };

  if (!user) {
    return <UserLayout><p className={styles.hint}>Loading profile...</p></UserLayout>;
  }

  return (
    <UserLayout>
      <div className={styles.page}>
        <div className={styles.header}>
          <div className={styles.cover}></div>
          <div className={styles.headerRow}>
            <img className={styles.avatar} src={mediaUrl(user.userId?.profilePicture || "defaultProfile.png")} alt="avatar" />
            <div className={styles.headerInfo}>
              <p className={styles.name}>{user.userId?.name}</p>
              <p className={styles.headline}>{user.currPost || "No headline"}</p>
              <p className={styles.meta}>@{user.userId?.username} · {user.userId?.email}</p>
              {user.bio && <p className={styles.bio}>{user.bio}</p>}
            </div>
            <div className={styles.headerActions}>
              {String(myId) === String(id) ? (
                <div className={styles.actionButton} onClick={() => router.push("/profile")}>My Profile</div>
              ) : isConnected ? (
                <div className={styles.actionButtonDisabled}>Connected</div>
              ) : requestSent ? (
                <div className={styles.actionButtonDisabled}>Request Sent</div>
              ) : (
                <div className={styles.actionButton} onClick={handleConnect}>Connect</div>
              )}
              <div className={styles.actionButtonOutline} onClick={handleDownloadResume}>Download Resume</div>
            </div>
          </div>
        </div>

        {message && <p className={styles.message}>{message}</p>}

        <div className={styles.card}>
          <p className={styles.cardTitle}>Experience</p>
          {user.pastWork?.length === 0 && <p className={styles.empty}>No work experience added</p>}
          {user.pastWork?.map((work, index) => (
            <div key={index} className={styles.listItem}>
              <p className={styles.listTitle}>{work.position || "Position"}</p>
              <p className={styles.listMeta}>{work.company || "Company"}{work.years ? ` · ${work.years} yrs` : ""}</p>
            </div>
          ))}
          <p className={styles.cardTitle}>Education</p>
          {user.education?.length === 0 && <p className={styles.empty}>No education added</p>}
          {user.education?.map((edu, index) => (
            <div key={index} className={styles.listItem}>
              <p className={styles.listTitle}>{edu.degree || "Degree"}</p>
              <p className={styles.listMeta}>{edu.school || "School"}{edu.fieldOfStudy ? ` · ${edu.fieldOfStudy}` : ""}</p>
            </div>
          ))}
        </div>
      </div>
    </UserLayout>
  );
}