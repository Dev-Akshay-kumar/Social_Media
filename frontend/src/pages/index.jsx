import UserLayout from "@/layout/UserLayout";
import styles from "@/styles/Home.module.css";
import feedStyles from "./feed.module.css";

import { useRouter } from "next/router";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAllPosts } from "@/config/redux/action/postAction";
import {
  fetchUserProfile,
  fetchMyConnections,
  fetchReceivedRequests,
} from "@/config/redux/action/authAction";
import { markLoggedIn } from "@/config/redux/reducer/authReducer";
import { isLoggedIn } from "@/utils/index.js";
import { mediaUrl } from "@/config/index.jsx";
import CreatePostComponent from "@/components/createPost";
import PostCardComponent from "@/components/postCard";

export default function Home() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { userProfile, loggedIn, myConnections, receivedRequests } = useSelector((state) => state.auth);
  const { posts, isLoading } = useSelector((state) => state.post);

  useEffect(() => {
    if (isLoggedIn()) dispatch(markLoggedIn());
  }, [dispatch]);

  useEffect(() => {
    if (loggedIn) {
      dispatch(fetchUserProfile());
      dispatch(fetchAllPosts());
      dispatch(fetchMyConnections());
      dispatch(fetchReceivedRequests());
    }
  }, [dispatch, loggedIn]);

  if (!loggedIn) {
    return (
      <UserLayout>
        <div className={styles.container}>
          <section className={styles.hero}>
            <div className={styles.heroLeft}>
              <p className={styles.badge}>The professional network</p>
              <h1 className={styles.heroTitle}>
                Connect with friends <span className={styles.accent}>without</span> exaggeration
              </h1>
              <p className={styles.heroSub}>
                A true social media platform, with stories no bluffs! Build your profile, share your work, and grow a real network.
              </p>
              <div className={styles.ctaRow}>
                <div onClick={() => { router.push("/login") }} className={styles.buttonJoin}>
                  Join Now
                </div>
                <div onClick={() => { router.push("/login") }} className={styles.buttonOutline}>
                  Sign In
                </div>
              </div>
              <div className={styles.statsRow}>
                <div><strong>500+</strong><span>Members</span></div>
                <div><strong>1k+</strong><span>Posts</span></div>
                <div><strong>200+</strong><span>Connections</span></div>
              </div>
            </div>
            <div className={styles.heroRight}>
              <div className={styles.heroImageCard}>
                <img src="/images/social_media.jpg" alt="Social Media" />
              </div>
            </div>
          </section>

          <section className={styles.features}>
            <h2>Everything you need to grow</h2>
            <div className={styles.featuresGrid}>
              <div className={styles.featureCard}>
                <p className={styles.featureNum}>01</p>
                <h3>Build your profile</h3>
                <p>Showcase your work history, education, and headline. Download a professional PDF resume in one click.</p>
              </div>
              <div className={styles.featureCard}>
                <p className={styles.featureNum}>02</p>
                <h3>Share what matters</h3>
                <p>Post updates with images and videos. Like and comment on what your network shares.</p>
              </div>
              <div className={styles.featureCard}>
                <p className={styles.featureNum}>03</p>
                <h3>Connect and grow</h3>
                <p>Send connection requests, accept invites, and find people you may know across your network.</p>
              </div>
            </div>
          </section>

          <footer className={styles.footer}>
            <p>TalentHub</p>
            <span>© 2026 TalentHub. Built for honest networking.</span>
          </footer>
        </div>
      </UserLayout>
    );
  }

  return (
    <UserLayout>
      <div className={feedStyles.layout}>
        <aside className={feedStyles.sidebar}>
          <div className={feedStyles.card}>
            <div className={feedStyles.cover}></div>
            <img
              className={feedStyles.sidebarAvatar}
              src={mediaUrl(userProfile?.user?.profilePicture || "defaultProfile.png")}
              alt="avatar"
              onClick={() => router.push("/profile")}
            />
            <p className={feedStyles.sidebarName}>Welcome back, {userProfile?.user?.name?.split(" ")[0] || "there"}</p>
            <p className={feedStyles.sidebarHeadline}>{userProfile?.currPost || "Add your current position"}</p>
            <div className={feedStyles.viewProfile} onClick={() => router.push("/profile")}>
              View Profile
            </div>
          </div>
          <div className={feedStyles.card}>
            <p className={feedStyles.cardTitle}>My Network</p>
            <div className={feedStyles.networkStats}>
              <div className={feedStyles.statBox}>
                <strong>{myConnections?.length || 0}</strong>
                <span>Connections</span>
              </div>
              <div className={feedStyles.statBox}>
                <strong>{receivedRequests?.length || 0}</strong>
                <span>Requests</span>
              </div>
            </div>
            <div className={feedStyles.viewProfile} onClick={() => router.push("/network")}>
              Go to Network
            </div>
          </div>
        </aside>

        <main className={feedStyles.feed}>
          <CreatePostComponent />
          {isLoading && posts.length === 0 && <p className={feedStyles.hint}>Loading posts...</p>}
          {!isLoading && posts.length === 0 && <p className={feedStyles.hint}>No posts yet. Be the first to post!</p>}
          {posts.map((post) => (
            <PostCardComponent key={post._id} post={post} />
          ))}
        </main>
      </div>
    </UserLayout>
  );
}