import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import connectDB from '@/lib/db';
import Application from '@/models/Application';
import Job from '@/models/Job';

async function getMobileFromToken() {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth-token')?.value;

    if (!token) return null;

    // Token format: mock-jwt-token-{mobile}-{role}
    const parts = token.split('-');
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

        // Find applications by this user
        const applications = await Application.find({ applicantMobile: mobile }).sort({ appliedAt: -1 });

        // Populate job details manually
        const jobIds = applications.map((app: any) => app.jobId);
        const jobs = await Job.find({ _id: { $in: jobIds } });

        const applicationsWithJob = applications.map((app: any) => {
            const job = jobs.find((j: any) => j._id.toString() === app.jobId.toString());
            return {
                _id: app._id,
                status: app.status,
                appliedAt: app.appliedAt,
                job: job ? {
                    _id: job._id,
                    title: job.title,
                    location: job.location,
                    salary: job.salary,
                    type: job.type
                } : {
                    _id: app.jobId,
                    title: 'Job Unavailable',
                    location: 'N/A',
                    salary: 'N/A',
                    type: 'N/A'
                }
            };
        });

        return NextResponse.json({ success: true, data: applicationsWithJob });
    } catch (error) {
        console.error('Error fetching user applications:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
