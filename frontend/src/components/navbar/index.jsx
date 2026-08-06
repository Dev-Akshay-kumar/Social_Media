import React from 'react'
import styles from './styles.module.css'
import { useRouter } from 'next/router';

export default function NavBarComponent() {

    const router = useRouter();

  return (
    <div className={styles.container}>
      <nav className={styles.navBar}>

        <h1 style={{cursor: "pointer", fontSize: 23}} onClick={() => {
            router.push("/")
        }}>TalentHub</h1>

        <div className={styles.navBarOptionContainer}>


          <div>

            <div style={{display: 'flex', gap: '1.2rem'}}>
              {/* <p>Hey, {authState.user?.userId?.name}</p> */}
              <p onClick={() => {
                router.push("/profile")
              }} style={{fontWeight: 'bold', cursor: 'pointer'}}>Profile</p>

              <p onClick={() => {
                localStorage.removeItem("token")
                router.push("/login")
                // dispatch(reset())
              }} style={{fontWeight: 'bold', cursor: 'pointer'}}>Logout</p>

            </div>

            </div>

        </div>

      </nav>
    </div>
  )
}