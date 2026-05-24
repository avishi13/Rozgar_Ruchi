import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import connectDB from '@/lib/db';
import Job from '@/models/Job';

export async function GET() {
    try {
        await connectDB();

        // Verify Admin Role
        const cookieStore = await cookies();
        const token = cookieStore.get('auth-token');

        if (!token) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const tokenParts = token.value.split('-');
        const role = tokenParts[tokenParts.length - 1];

        if (role !== 'admin') {
            return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
        }

        // Fetch all jobs sorted by creation date
        const jobs = await Job.find({}).sort({ createdAt: -1 });

        return NextResponse.json({ success: true, data: jobs });
    } catch (error) {
        console.error('Error fetching jobs:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
