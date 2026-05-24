type OtpEntry = {
    otp: string;
    role: string;
    expires: number;
};

// Simple in-memory store (reset on server restart)
export const otpStore: Record<string, OtpEntry> = {};
