import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Application from '@/models/Application';
import User from '@/models/User';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        await connectDB();
        const { id } = await params;
        // Fetch applications for this job
        // We also need applicant details. In Mongoose we can use .populate() if we had refs set up correctly with ObjectIds.
        // Our Application model has `applicantMobile` as a string, and User model has `mobile` as a string.
        // So we can't use standard populate easily unless we change schema to use ObjectId refs.
        // For now, let's fetch applications and then fetch users manually or use aggregation.

        const applications = await Application.find({ jobId: id });

        // Get all applicant mobiles
        const applicantMobiles = applications.map((app: any) => app.applicantMobile);

        // Fetch user details for these mobiles
        const users = await User.find({ mobile: { $in: applicantMobiles } });

        // Map applications to include user details
        const applicationsWithDetails = applications.map((app: any) => {
            const user = users.find((u: any) => u.mobile === app.applicantMobile);
            return {
                _id: app._id,
                jobId: app.jobId,
                status: app.status,
                appliedAt: app.appliedAt,
                applicant: user ? {
                    name: user.name || 'Unknown',
                    mobile: user.mobile,
                    experience: user.experience || 'N/A',
                    location: user.location || 'N/A'
                } : {
                    name: 'Unknown',
                    mobile: app.applicantMobile,
                    experience: 'N/A',
                    location: 'N/A'
                }
            };
        });

        return NextResponse.json({ success: true, data: applicationsWithDetails });
    } catch (error) {
        console.error('Error fetching applicants:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
