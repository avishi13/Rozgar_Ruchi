import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Application from '@/models/Application';
import Job from '@/models/Job';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        await connectDB();
        const { id } = await params;
        const jobId = id;
        const { applicantMobile } = await request.json();
        console.log(`[Apply API] Request for Job ${jobId}, Mobile: ${applicantMobile}`);

        if (!applicantMobile) {
            console.log('[Apply API] Error: Missing applicantMobile');
            return NextResponse.json({ error: 'Applicant mobile number required' }, { status: 400 });
        }

        // Verify Job exists
        const job = await Job.findById(jobId);
        if (!job) {
            console.log('[Apply API] Error: Job not found');
            return NextResponse.json({ error: 'Job not found' }, { status: 404 });
        }

        // Check if already applied
        const existingApplication = await Application.findOne({ jobId, applicantMobile });
        if (existingApplication) {
            console.log('[Apply API] Error: Already applied');
            return NextResponse.json({ error: 'Already applied to this job' }, { status: 400 });
        }

        // Create Application
        const application = await Application.create({
            jobId,
            applicantMobile,
            status: 'Pending'
        });

        return NextResponse.json({ success: true, message: 'Application submitted', data: application });
    } catch (error) {
        console.error('Error submitting application:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
