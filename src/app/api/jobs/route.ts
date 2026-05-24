import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Job from '@/models/Job';

export async function GET(request: Request) {
    try {
        await connectDB();
        const { searchParams } = new URL(request.url);
        const postedBy = searchParams.get('postedBy');

        let query: any = { status: 'Active' };

        if (postedBy) {
            // If postedBy is provided, show ALL jobs for that user (Active & Closed)
            query = { postedBy };
        } else {
            // For workers: filter by skill level if provided
            const workerSkillLevel = searchParams.get('workerSkillLevel');
            if (workerSkillLevel) {
                // Workers see jobs that match their level or "any"
                // Also include jobs without skillLevelRequired set (old jobs treated as 'any')
                // Beginner: sees 'beginner' or 'any' or unset
                // Junior: sees 'beginner', 'junior', 'any' or unset
                // Senior: sees all jobs
                if (workerSkillLevel === 'beginner') {
                    query.$or = [
                        { skillLevelRequired: { $in: ['beginner', 'any'] } },
                        { skillLevelRequired: { $exists: false } },
                        { skillLevelRequired: null }
                    ];
                } else if (workerSkillLevel === 'junior') {
                    query.$or = [
                        { skillLevelRequired: { $in: ['beginner', 'junior', 'any'] } },
                        { skillLevelRequired: { $exists: false } },
                        { skillLevelRequired: null }
                    ];
                }
                // Seniors can see all jobs, no filter needed
            }
        }

        const jobs = await Job.find(query).sort({ createdAt: -1 });
        
        // Fetch all unique recruiters in one query (Optimization: Fixes N+1 issue)
        const recruiterMobiles = [...new Set(jobs.map(job => job.postedBy))];
        const User = (await import('@/models/User')).default;
        const recruiters = await User.find({ mobile: { $in: recruiterMobiles } })
            .select('name businessName profilePicture mobile');
        
        const recruiterMap = new Map(recruiters.map(r => [r.mobile, r]));

        const jobsWithRecruiter = jobs.map((job) => {
            const recruiter = recruiterMap.get(job.postedBy);
            return {
                ...job.toObject(),
                recruiter: recruiter ? {
                    name: recruiter.name,
                    businessName: recruiter.businessName,
                    profilePicture: recruiter.profilePicture
                } : null
            };
        });

        return NextResponse.json({ success: true, data: jobsWithRecruiter });
    } catch (error) {
        console.error('Error fetching jobs:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        await connectDB();
        const rawBody = await request.json();

        // Sanitize input: only allow specific fields
        const allowedFields = ['title', 'description', 'company', 'location', 'salary', 'type', 'category', 'postedBy', 'skillLevelRequired'];
        const sanitizedBody: any = {};
        allowedFields.forEach(field => {
            if (rawBody[field] !== undefined) sanitizedBody[field] = rawBody[field];
        });

        // Set default status
        sanitizedBody.status = 'Active';

        if (!sanitizedBody.title || !sanitizedBody.postedBy) {
            return NextResponse.json({ error: 'Title and PostedBy are required' }, { status: 400 });
        }

        const newJob = await Job.create(sanitizedBody);
        return NextResponse.json({ success: true, data: newJob }, { status: 201 });
    } catch (error) {
        console.error('Error creating job:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
