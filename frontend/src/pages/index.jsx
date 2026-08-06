import UserLayout from "@/layout/UserLayout";
import styles from "@/styles/Home.module.css";

import { useRouter } from "next/router";
export default function Home() {
  const router = useRouter();

  return (
    <UserLayout>

     <div className={styles.container}>
        <div className={styles.mainContainer}>
          <div className={styles.mainContainer__left}>
                <p>Connect with frirends without Exaggeration</p>
                <p>A true social media platform, with stories no bluffs!</p>
                <div onClick={()=>{router.push("/login")}} className={styles.buttonJoin}>
                  <p>Join Now</p>
                </div>
          </div>  
          <div className={styles.mainContainer__right}>
           <img src="/images/social_media.jpg" alt="Social Media" />
          </div>
        </div>
      </div>
    </UserLayout>
  );
}
