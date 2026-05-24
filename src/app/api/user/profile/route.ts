import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import connectDB from '@/lib/db';
import User from '@/models/User';

async function getMobileFromToken() {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth-token')?.value;

    if (!token) return null;

    // Token format: mock-jwt-token-{mobile}-{role}
    // We need to extract the mobile number.
    // Let's assume the format is consistent.
    // Split by '-'
    const parts = token.split('-');
    // parts[0] = mock
    // parts[1] = jwt
    // parts[2] = token
    // parts[3] = mobile
    // parts[4] = role

    if (parts.length >= 5) {
        return parts[3];
    }
    return null;
}

export async function GET() {
    try {
        await connectDB();
        const mobile = await getMobileFromToken();

        if (!mobile) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = await User.findOne({ mobile });
        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true, data: user });
    } catch (error) {
        console.error('Error fetching profile:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function PUT(request: Request) {
    try {
        await connectDB();
        const mobile = await getMobileFromToken();

        if (!mobile) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();

        // Allowed fields to update
        const updateData: any = {};
        if (body.name !== undefined) updateData.name = body.name;
        if (body.businessName !== undefined) updateData.businessName = body.businessName;
        if (body.location !== undefined) updateData.location = body.location;
        if (body.profilePicture !== undefined) updateData.profilePicture = body.profilePicture;
        if (body.experience !== undefined) updateData.experience = body.experience;
        if (body.skills !== undefined) updateData.skills = body.skills;

        const user = await User.findOneAndUpdate(
            { mobile },
            { $set: updateData },
            { new: true }
        );

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true, data: user });
    } catch (error) {
        console.error('Error updating profile:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
