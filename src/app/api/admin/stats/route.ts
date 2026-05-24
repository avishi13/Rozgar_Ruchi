import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import connectDB from '@/lib/db';
import User from '@/models/User';
import Job from '@/models/Job';
import Application from '@/models/Application';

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

        // Fetch counts
        const totalUsers = await User.countDocuments({});
        const activeJobs = await Job.countDocuments({ status: 'Active' });
        const totalApplications = await Application.countDocuments({});

        // Mock daily visits for now as we don't track analytics yet
        const dailyVisits = Math.floor(Math.random() * 100) + 50;

        return NextResponse.json({
            success: true,
            data: {
                totalUsers,
                activeJobs,
                totalApplications,
                dailyVisits
            }
        });
    } catch (error) {
        console.error('Error fetching stats:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
