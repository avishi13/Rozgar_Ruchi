"use client";

import { Suspense, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import axios from "axios";

function VerifyOtpForm() {
    const searchParams = useSearchParams();
    const role = searchParams.get("role") || "worker";
    const mobile = searchParams.get("mobile") || "";
    const router = useRouter();
    const [otp, setOtp] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!otp) {
            setError("Please enter the OTP");
            return;
        }
        setError("");
        setLoading(true);
        try {
            const response = await axios.post("/api/auth/verify-otp", { mobileNumber: mobile, otp, role });
            const userRole = response.data.role;
            router.push(`/dashboard/${userRole}`);
        } catch (err: any) {
            setError(err?.response?.data?.error || "OTP verification failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 dark:from-gray-800 dark:via-gray-900 dark:to-black">
            <div className="w-full max-w-md bg-white/80 dark:bg-gray-800/80 rounded-2xl shadow-2xl p-8 backdrop-blur-md border border-white/20">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary/30">
                        <span className="text-white font-bold text-3xl">🔐</span>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Enter OTP</h2>
                    <p className="text-sm text-gray-500 mt-2">We sent a code to <strong>{mobile}</strong></p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label htmlFor="otp" className="block text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400 mb-2">
                            Verification Code
                        </label>
                        <input
                            id="otp"
                            type="text"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            placeholder="6‑digit code"
                            className="w-full rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-3 font-medium text-center text-2xl tracking-[0.5em] focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                            maxLength={6}
                            required
                        />
                    </div>
                    {error && <p className="text-red-500 text-sm font-medium bg-red-50 dark:bg-red-900/20 px-4 py-2 rounded-xl">{error}</p>}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-xl bg-primary hover:bg-primary/90 text-white font-bold py-3 transition-all hover:scale-[1.02] active:scale-95 shadow-lg shadow-primary/20 disabled:opacity-50 disabled:hover:scale-100"
                    >
                        {loading ? "Verifying..." : "Verify & Continue →"}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default function VerifyOtpPage() {
    return (
        <Suspense fallback={
            <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 dark:from-gray-800 dark:via-gray-900 dark:to-black">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        }>
            <VerifyOtpForm />
        </Suspense>
    );
}
