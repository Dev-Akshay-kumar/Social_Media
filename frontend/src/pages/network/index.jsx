import UserLayout from "@/layout/UserLayout";
import styles from "./network.module.css";

import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchAllUsers,
  fetchSentRequests,
  fetchReceivedRequests,
  fetchMyConnections,
  sendConnectionRequest,
  acceptConnectionRequest,
} from "@/config/redux/action/authAction";
import { mediaUrl } from "@/config/index.jsx";
import { isLoggedIn } from "@/utils/index.js";

const TABS = {
  CONNECTIONS: "connections",
  PEOPLE: "people",
  RECEIVED: "received",
  SENT: "sent",
};

export default function Network() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { allUsers, sentRequests, receivedRequests, myConnections, userProfile } = useSelector((state) => state.auth);
  const [tab, setTab] = useState(TABS.CONNECTIONS);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!isLoggedIn()) {
      router.push("/login");
      return;
    }
    dispatch(fetchAllUsers());
    dispatch(fetchSentRequests());
    dispatch(fetchReceivedRequests());
    dispatch(fetchMyConnections());
  }, [dispatch, router]);

  const myId = userProfile?.user?._id || userProfile?.userId?._id;

  const hasSentRequest = (userId) =>
    sentRequests.some((r) => String(r.connectionId?._id || r.connectionId) === String(userId));

  const isConnected = (userId) =>
    myConnections.some((c) => String(c._id) === String(userId));

  const handleConnect = (userId) => {
    dispatch(sendConnectionRequest(userId)).then((res) => {
      if (res.error) setMessage(res.payload?.message || "Could not send request");
      else dispatch(fetchSentRequests());
    });
  };

  const handleAccept = (requestId) => {
    dispatch(acceptConnectionRequest({ requestId, action_type: "accepted" })).then(() => {
      dispatch(fetchReceivedRequests());
      dispatch(fetchMyConnections());
    });
  };

  const handleReject = (requestId) => {
    dispatch(acceptConnectionRequest({ requestId, action_type: "rejected" })).then(() => {
      dispatch(fetchReceivedRequests());
    });
  };

  const people = allUsers.filter((u) => String(u.userId?._id) !== String(myId));

  return (
    <UserLayout>
      <div className={styles.page}>
        <div className={styles.tabs}>
          <div
            className={`${styles.tab} ${tab === TABS.CONNECTIONS ? styles.activeTab : ""}`}
            onClick={() => setTab(TABS.CONNECTIONS)}
          >
            Connections ({myConnections.length})
          </div>
          <div
            className={`${styles.tab} ${tab === TABS.PEOPLE ? styles.activeTab : ""}`}
            onClick={() => setTab(TABS.PEOPLE)}
          >
            People
          </div>
          <div
            className={`${styles.tab} ${tab === TABS.RECEIVED ? styles.activeTab : ""}`}
            onClick={() => setTab(TABS.RECEIVED)}
          >
            Received ({receivedRequests.length})
          </div>
          <div
            className={`${styles.tab} ${tab === TABS.SENT ? styles.activeTab : ""}`}
            onClick={() => setTab(TABS.SENT)}
          >
            Sent ({sentRequests.length})
          </div>
        </div>

        {message && <p className={styles.message}>{message}</p>}

        {tab === TABS.CONNECTIONS && (
          <div className={styles.list}>
            {myConnections.length === 0 && <p className={styles.hint}>You have no connections yet. Accept or send requests!</p>}
            {myConnections.map((conn) => (
              <div key={conn._id} className={styles.card}>
                <img
                  className={styles.avatar}
                  src={mediaUrl(conn.profilePicture || "defaultProfile.png")}
                  alt="avatar"
                  onClick={() => router.push(`/user/${conn._id}`)}
                />
                <div className={styles.info} onClick={() => router.push(`/user/${conn._id}`)}>
                  <p className={styles.name}>{conn.name}</p>
                  <p className={styles.meta}>@{conn.username}</p>
                  {conn.email && <p className={styles.meta}>{conn.email}</p>}
                </div>
                <div className={styles.button} onClick={() => router.push(`/user/${conn._id}`)}>View Profile</div>
              </div>
            ))}
          </div>
        )}

        {tab === TABS.PEOPLE && (
          <div className={styles.list}>
            {people.length === 0 && <p className={styles.hint}>No other users yet. Invite your friends!</p>}
            {people.map((user) => (
              <div key={user._id} className={styles.card}>
                <img
                  className={styles.avatar}
                  src={mediaUrl(user.userId?.profilePicture || "defaultProfile.png")}
                  alt="avatar"
                  onClick={() => router.push(`/user/${user.userId?._id}`)}
                />
                <div className={styles.info} onClick={() => router.push(`/user/${user.userId?._id}`)}>
                  <p className={styles.name}>{user.userId?.name}</p>
                  <p className={styles.meta}>@{user.userId?.username}</p>
                  <p className={styles.meta}>{user.currPost || ""}</p>
                </div>
                {isConnected(user.userId?._id) ? (
                  <div className={styles.buttonDisabled}>Connected</div>
                ) : hasSentRequest(user.userId?._id) ? (
                  <div className={styles.buttonDisabled}>Request Sent</div>
                ) : (
                  <div className={styles.button} onClick={() => handleConnect(user.userId?._id)}>Connect</div>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === TABS.RECEIVED && (
          <div className={styles.list}>
            {receivedRequests.length === 0 && <p className={styles.hint}>No incoming connection requests</p>}
            {receivedRequests.map((request) => (
              <div key={request._id} className={styles.card}>
                <img
                  className={styles.avatar}
                  src={mediaUrl(request.userId?.profilePicture || "defaultProfile.png")}
                  alt="avatar"
                  onClick={() => router.push(`/user/${request.userId?._id}`)}
                />
                <div className={styles.info} onClick={() => router.push(`/user/${request.userId?._id}`)}>
                  <p className={styles.name}>{request.userId?.name}</p>
                  <p className={styles.meta}>@{request.userId?.username} wants to connect with you</p>
                </div>
                <div className={styles.actionGroup}>
                  <div className={styles.button} onClick={() => handleAccept(request._id)}>Accept</div>
                  <div className={styles.buttonOutline} onClick={() => handleReject(request._id)}>Reject</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === TABS.SENT && (
          <div className={styles.list}>
            {sentRequests.length === 0 && <p className={styles.hint}>No outgoing connection requests</p>}
            {sentRequests.map((request) => (
              <div key={request._id} className={styles.card}>
                <img
                  className={styles.avatar}
                  src={mediaUrl(request.connectionId?.profilePicture || "defaultProfile.png")}
                  alt="avatar"
                  onClick={() => router.push(`/user/${request.connectionId?._id}`)}
                />
                <div className={styles.info} onClick={() => router.push(`/user/${request.connectionId?._id}`)}>
                  <p className={styles.name}>{request.connectionId?.name}</p>
                  <p className={styles.meta}>@{request.connectionId?.username}</p>
                </div>
                <div className={styles.buttonDisabled}>
                  {request.status_accepted === null ? "Pending" : request.status_accepted ? "Accepted" : "Rejected"}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </UserLayout>
  );
}