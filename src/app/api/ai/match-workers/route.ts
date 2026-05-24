import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import connectDB from '@/lib/db';
import Job from '@/models/Job';
import User from '@/models/User';

// Keyword mapping for service categories to related skills
const CATEGORY_SKILL_MAP: { [key: string]: string[] } = {
    'Plumbing': ['plumber', 'plumbing', 'pipe', 'water', 'leak', 'tap', 'drain', 'sanitary', 'pipeline'],
    'Electrical': ['electrician', 'electrical', 'wiring', 'circuit', 'switch', 'power', 'light', 'fan', 'inverter'],
    'Cooking': ['cook', 'cooking', 'chef', 'kitchen', 'food', 'catering', 'baking', 'recipe'],
    'Driving': ['driver', 'driving', 'car', 'vehicle', 'transport', 'delivery', 'taxi', 'auto'],
    'Cleaning': ['cleaning', 'cleaner', 'housekeeping', 'maid', 'sweep', 'mop', 'wash', 'laundry'],
    'Carpentry': ['carpenter', 'carpentry', 'wood', 'furniture', 'cabinet', 'door', 'table', 'chair'],
    'Painting': ['painter', 'painting', 'wall', 'color', 'whitewash', 'polish', 'varnish'],
    'Gardening': ['gardener', 'gardening', 'plant', 'lawn', 'tree', 'nursery', 'landscape'],
    'Security': ['security', 'guard', 'watchman', 'patrol', 'safety', 'surveillance'],
    'Delivery': ['delivery', 'courier', 'parcel', 'package', 'shipping', 'logistics'],
    'Teaching': ['teacher', 'teaching', 'tutor', 'tuition', 'education', 'training', 'coaching'],
    'Housekeeping': ['housekeeping', 'housekeeper', 'maid', 'domestic', 'helper', 'nanny', 'babysitter'],
    'AC Repair': ['ac', 'air conditioner', 'hvac', 'cooling', 'refrigeration', 'ac repair'],
    'Appliance Repair': ['appliance', 'repair', 'fridge', 'washing machine', 'microwave', 'geyser'],
    'Masonry': ['mason', 'masonry', 'brick', 'cement', 'construction', 'building', 'tile'],
    'Tailoring': ['tailor', 'tailoring', 'stitch', 'sewing', 'alteration', 'fabric', 'clothes'],
    'Beauty & Salon': ['beauty', 'salon', 'haircut', 'makeup', 'facial', 'parlor', 'spa', 'mehndi'],
};

function calculateMatchScore(worker: any, job: any): number {
    let score = 0;

    // 1. Skill Match (35 points max)
    const jobKeywords = [
        job.title?.toLowerCase() || '',
        job.description?.toLowerCase() || '',
        job.serviceCategory?.toLowerCase() || ''
    ].join(' ');

    const workerSkills = (worker.skills || []).map((s: string) => s.toLowerCase());

    // Check direct skill match
    let skillMatchCount = 0;
    for (const skill of workerSkills) {
        if (jobKeywords.includes(skill)) {
            skillMatchCount++;
        }
    }

    // Check category-based matching
    if (job.serviceCategory && CATEGORY_SKILL_MAP[job.serviceCategory]) {
        const categoryKeywords = CATEGORY_SKILL_MAP[job.serviceCategory];
        for (const skill of workerSkills) {
            for (const keyword of categoryKeywords) {
                if (skill.includes(keyword) || keyword.includes(skill)) {
                    skillMatchCount++;
                    break;
                }
            }
        }
    }

    // Also check if worker skills appear in job title/description
    for (const skill of workerSkills) {
        for (const [, keywords] of Object.entries(CATEGORY_SKILL_MAP)) {
            if (keywords.some(k => skill.includes(k) || k.includes(skill))) {
                if (keywords.some(k => jobKeywords.includes(k))) {
                    skillMatchCount++;
                    break;
                }
            }
        }
    }

    score += Math.min(35, skillMatchCount * 12); // Cap at 35

    // 2. Skill Level Match (25 points max)
    const requiredLevel = job.skillLevelRequired || 'any';
    const workerLevel = worker.skillLevel || 'beginner';

    const levelRank: { [key: string]: number } = { 'beginner': 1, 'junior': 2, 'senior': 3 };

    if (requiredLevel === 'any') {
        score += 20; // Partial credit for any level
    } else if (workerLevel === requiredLevel) {
        score += 25; // Exact match
    } else if (levelRank[workerLevel] > levelRank[requiredLevel]) {
        score += 15; // Over-qualified: partial credit
    } else {
        score += 5; // Under-qualified: minimal credit
    }

    // Complex work bonus for seniors
    if (requiredLevel === 'senior' && workerLevel === 'senior') {
        score += 10;
    }

    // 3. Rating (20 points max)
    const ratingScore = ((worker.averageRating || 0) / 5) * 20;
    score += Math.round(ratingScore);

    // 4. Location Match (10 points max)
    if (job.location && worker.location) {
        const jobLoc = job.location.toLowerCase().trim();
        const workerLoc = worker.location.toLowerCase().trim();
        if (jobLoc === workerLoc) {
            score += 10;
        } else if (workerLoc.includes(jobLoc) || jobLoc.includes(workerLoc)) {
            score += 6; // Partial location match
        }
    }

    // 5. Experience (10 points max)
    if (worker.totalRatings > 0) {
        score += Math.min(10, worker.totalRatings);
    }

    return Math.min(100, score);
}

export async function GET(request: Request) {
    try {
        await connectDB();

        // Verify authentication
        const cookieStore = await cookies();
        const token = cookieStore.get('auth-token');
        if (!token) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const jobId = searchParams.get('jobId');

        if (!jobId) {
            return NextResponse.json({ error: 'jobId is required' }, { status: 400 });
        }

        // Fetch the job
        const job = await Job.findById(jobId);
        if (!job) {
            return NextResponse.json({ error: 'Job not found' }, { status: 404 });
        }

        // Fetch all active workers
        const workers = await User.find({
            role: 'worker',
            status: 'active'
        }).select('name mobile skills skillLevel averageRating totalRatings location experience profilePicture trustScore');

        // Calculate match scores and sort
        const rankedWorkers = workers.map((worker: any) => {
            const matchScore = calculateMatchScore(worker, job);
            return {
                _id: worker._id,
                name: worker.name || 'Unknown',
                mobile: worker.mobile,
                skills: worker.skills || [],
                skillLevel: worker.skillLevel || 'beginner',
                averageRating: worker.averageRating || 0,
                totalRatings: worker.totalRatings || 0,
                location: worker.location || 'N/A',
                experience: worker.experience || 'Fresher',
                profilePicture: worker.profilePicture,
                trustScore: worker.trustScore || 0,
                matchScore,
            };
        })
            .sort((a: any, b: any) => b.matchScore - a.matchScore)
            .slice(0, 20); // Return top 20 matches

        return NextResponse.json({ success: true, data: rankedWorkers });
    } catch (error) {
        console.error('Error in AI match-workers:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
