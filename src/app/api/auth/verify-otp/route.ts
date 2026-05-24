import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import connectDB from '@/lib/db';
import OTP from '@/models/OTP';
import User from '@/models/User';

export async function POST(request: Request) {
    try {
        await connectDB();
        const { mobileNumber, otp, role } = await request.json();

        // Find OTP in DB
        const otpRecord = await OTP.findOne({ mobile: mobileNumber });

        if (!otpRecord) {
            return NextResponse.json({ error: 'OTP expired or not requested' }, { status: 400 });
        }

        if (otpRecord.otp !== otp) {
            return NextResponse.json({ error: 'Invalid OTP' }, { status: 400 });
        }

        // Check if OTP is expired (handled by TTL index, but good to double check)
        if (new Date() > otpRecord.expires) {
            return NextResponse.json({ error: 'OTP expired' }, { status: 400 });
        }

        // OTP Valid - Create or Update User
        let user = await User.findOne({ mobile: mobileNumber });

        // Superadmin Logic
        if (mobileNumber === '987654321') {
            if (!user) {
                user = await User.create({
                    mobile: mobileNumber,
                    role: 'admin',
                });
            } else if (user.role !== 'admin') {
                user.role = 'admin';
                await user.save();
            }
        } else if (!user) {
            user = await User.create({
                mobile: mobileNumber,
                role: role || otpRecord.role || 'worker',
            });
        }

        // Block suspended users
        if (user.status === 'suspended') {
            return NextResponse.json({ error: 'Your account has been suspended. Contact admin.' }, { status: 403 });
        }

        // Delete used OTP
        await OTP.deleteOne({ _id: otpRecord._id });

        // Create Session (Mock JWT for now)
        const token = `mock-jwt-token-${mobileNumber}-${user.role}`;

        // Set HttpOnly Cookie
        (await cookies()).set('auth-token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 60 * 60 * 24 * 7, // 1 week
            path: '/',
        });

        return NextResponse.json({ success: true, message: 'Login successful', role: user.role });
    } catch (error) {
        console.error('Error in verify-otp:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
