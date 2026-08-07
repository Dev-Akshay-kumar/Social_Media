import { useRouter } from 'next/router'
import React, { useEffect } from 'react'

export default function Dashboard() {

    const router = useRouter();

    useEffect(() => {
        router.replace("/");
    }, [router]);

    return (
        <div>Redirecting...</div>
    )
}