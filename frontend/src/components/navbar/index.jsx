import React, { useEffect, useRef, useState } from 'react'
import styles from './styles.module.css'
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import { logout, markLoggedIn } from '@/config/redux/reducer/authReducer';
import { fetchAllUsers } from '@/config/redux/action/authAction';
import { mediaUrl } from '@/config/index.jsx';
import { isLoggedIn } from '@/utils/index.js';

export default function NavBarComponent() {

    const router = useRouter();
    const dispatch = useDispatch();
    const { userProfile, allUsers, loggedIn } = useSelector((state) => state.auth);
    const [query, setQuery] = useState("");
    const [open, setOpen] = useState(false);
    const searchRef = useRef(null);

    useEffect(() => {
        if (isLoggedIn()) dispatch(markLoggedIn());
    }, [dispatch]);

    useEffect(() => {
        if (loggedIn) dispatch(fetchAllUsers());
    }, [loggedIn, dispatch]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (searchRef.current && !searchRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const myId = userProfile?.user?._id || userProfile?.userId?._id;

    const results = query.trim()
        ? allUsers
            .filter((u) => String(u.userId?._id) !== String(myId))
            .filter((u) => {
                const name = (u.userId?.name || "").toLowerCase();
                const username = (u.userId?.username || "").toLowerCase();
                const q = query.trim().toLowerCase();
                return name.includes(q) || username.includes(q);
            })
            .slice(0, 6)
        : [];

    const handleSelect = (userId) => {
        setQuery("");
        setOpen(false);
        router.push(`/user/${userId}`);
    };

    const navItems = [
        { label: "Home", path: "/" },
        { label: "Network", path: "/network" },
        { label: "Profile", path: "/profile" },
    ];

    const handleLogout = () => {
        dispatch(logout());
        router.push("/login");
    };

    return (
        <div className={styles.container}>
            <nav className={styles.navBar}>
                <h1 style={{ cursor: "pointer", fontSize: 23,color: "#385a6e" }} onClick={() => { router.push("/") }}>TalentHub</h1>
                {loggedIn && (
                    <>
                        <div className={styles.searchWrapper} ref={searchRef}>
                            <input
                                className={styles.searchInput}
                                type="text"
                                placeholder="Search by name or username..."
                                value={query}
                                onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
                                onFocus={() => setOpen(true)}
                            />
                            {open && results.length > 0 && (
                                <div className={styles.dropdown}>
                                    {results.map((u) => (
                                        <div
                                            key={u._id}
                                            className={styles.resultItem}
                                            onClick={() => handleSelect(u.userId?._id)}
                                        >
                                            <img
                                                className={styles.resultAvatar}
                                                src={mediaUrl(u.userId?.profilePicture || "defaultProfile.png")}
                                                alt="avatar"
                                            />
                                            <div>
                                                <p className={styles.resultName}>{u.userId?.name}</p>
                                                <p className={styles.resultUsername}>@{u.userId?.username}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                            {open && query.trim() && results.length === 0 && (
                                <div className={styles.dropdown}>
                                    <p className={styles.noResults}>No profiles found</p>
                                </div>
                            )}
                        </div>
                        <div className={styles.navBarOptionContainer}>
                            <div className={styles.navLinks}>
                                {navItems.map((item) => (
                                    <p
                                        key={item.path}
                                        onClick={() => { router.push(item.path) }}
                                        className={router.pathname === item.path || (item.path === "/profile" && router.pathname.startsWith("/profile")) ? styles.activeLink : styles.navLink}
                                    >
                                        {item.label}
                                    </p>
                                ))}
                            </div>
                            <div className={styles.navUser}>
                                {userProfile && (
                                    <img
                                        className={styles.avatar}
                                        src={mediaUrl(userProfile.user?.profilePicture || userProfile.userId?.profilePicture || "defaultProfile.png")}
                                        alt="avatar"
                                        onClick={() => { router.push("/profile") }}
                                    />
                                )}
                                <p onClick={handleLogout} className={styles.logoutLink}>Logout</p>
                            </div>
                        </div>
                    </>
                )}
            </nav>
        </div>
    )
}