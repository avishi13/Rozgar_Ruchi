import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import OTP from '@/models/OTP';

export async function POST(request: Request) {
    try {
        await connectDB();
        const { mobileNumber, role } = await request.json();
        if (!mobileNumber) {
            return NextResponse.json({ error: 'Mobile number required' }, { status: 400 });
        }
        // Generate a 6‑digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // Store OTP in MongoDB (upsert: update if exists, insert if not)
        await OTP.findOneAndUpdate(
            { mobile: mobileNumber },
            { otp, role: role || 'worker', expires: new Date(Date.now() + 5 * 60 * 1000) },
            { upsert: true, new: true }
        );

        // Send OTP via Twilio
        const accountSid = process.env.TWILIO_ACCOUNT_SID;
        const authToken = process.env.TWILIO_AUTH_TOKEN;
        const twilioNumber = process.env.TWILIO_PHONE_NUMBER;

        if (accountSid && authToken && twilioNumber) {
            try {
                const client = require('twilio')(accountSid, authToken);
                await client.messages.create({
                    body: `Your Rozgar Ruchi OTP is: ${otp}`,
                    from: twilioNumber,
                    to: mobileNumber.startsWith('+') ? mobileNumber : `+91${mobileNumber}` // Ensure +91 format
                });
                console.log(`✅ SMS sent to ${mobileNumber}`);
            } catch (twilioError) {
                console.error('❌ Twilio Error:', twilioError);
                // Fallback to console log if Twilio fails
                console.log(`🔐 OTP for ${mobileNumber} (${role}): ${otp}`);
            }
        } else {
            console.warn('⚠️ Twilio credentials missing. Logging OTP to console:', otp);
            console.log(`🔐 OTP for ${mobileNumber} (${role}): ${otp}`);
        }

        return NextResponse.json({ success: true, message: 'OTP sent' });
    } catch (error) {
        console.error('Error in request-otp:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
