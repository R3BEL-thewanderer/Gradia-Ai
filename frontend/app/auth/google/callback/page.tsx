"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { motion } from "framer-motion"
import Image from "next/image"

export default function GoogleCallbackPage() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const [error, setError] = useState<string | null>(null)
    const [status, setStatus] = useState("Authenticating with Google...")

    useEffect(() => {
        const code = searchParams.get("code")
        const errorParam = searchParams.get("error")

        if (errorParam) {
            setError("Google authentication was cancelled")
            setTimeout(() => router.push("/login"), 2000)
            return
        }

        if (!code) {
            setError("No authorization code received")
            setTimeout(() => router.push("/login"), 2000)
            return
        }

        // Exchange code for token via backend
        const exchangeCode = async () => {
            try {
                setStatus("Completing sign in...")

                const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/auth/google`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ code }),
                })

                const data = await response.json()

                if (!response.ok) {
                    throw new Error(data.message || "Authentication failed")
                }

                // Store token and user data
                localStorage.setItem("auth_token", data.data.token)
                localStorage.setItem("gradia_user", JSON.stringify(data.data.user))

                setStatus("Success! Redirecting...")

                // Redirect to dashboard
                router.push("/dashboard")
            } catch (err) {
                console.error("OAuth error:", err)
                setError(err instanceof Error ? err.message : "Authentication failed")
                setTimeout(() => router.push("/login"), 3000)
            }
        }

        exchangeCode()
    }, [searchParams, router])

    return (
        <div className="min-h-screen flex items-center justify-center bg-background">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center gap-6 text-center p-8"
            >
                <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    className="h-20 w-20 relative"
                >
                    <Image src="/gradia-logo.png" alt="Gradia" fill className="object-contain" />
                </motion.div>

                {error ? (
                    <>
                        <p className="text-destructive font-medium">{error}</p>
                        <p className="text-muted-foreground text-sm">Redirecting to login...</p>
                    </>
                ) : (
                    <>
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full"
                        />
                        <p className="text-muted-foreground">{status}</p>
                    </>
                )}
            </motion.div>
        </div>
    )
}
