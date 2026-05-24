import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import connectDB from '@/lib/db';
import Review from '@/models/Review';
import User from '@/models/User';

// GET - Fetch reviews for a worker
export async function GET(request: Request) {
    try {
        await connectDB();

        const { searchParams } = new URL(request.url);
        const workerId = searchParams.get('workerId');

        if (!workerId) {
            return NextResponse.json({ error: 'workerId is required' }, { status: 400 });
        }

        const reviews = await Review.find({ workerId })
            .populate('reviewerId', 'name businessName')
            .populate('jobId', 'title')
            .sort({ createdAt: -1 })
            .limit(10);

        return NextResponse.json({ success: true, data: reviews });
    } catch (error) {
        console.error('Error fetching reviews:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// POST - Submit a review for a worker
export async function POST(request: Request) {
    try {
        await connectDB();

        // Get reviewer from auth token
        const cookieStore = await cookies();
        const token = cookieStore.get('auth-token');

        if (!token) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const tokenParts = token.value.split('-');
        const reviewerMobile = tokenParts[3];

        const reviewer = await User.findOne({ mobile: reviewerMobile });
        if (!reviewer) {
            return NextResponse.json({ error: 'Reviewer not found' }, { status: 404 });
        }

        const { workerId, jobId, rating, comment } = await request.json();

        if (!workerId || !rating) {
            return NextResponse.json({ error: 'workerId and rating are required' }, { status: 400 });
        }

        if (rating < 1 || rating > 5) {
            return NextResponse.json({ error: 'Rating must be between 1 and 5' }, { status: 400 });
        }

        // Check if review already exists for this job
        const existingReview = await Review.findOne({
            workerId,
            reviewerId: reviewer._id,
            jobId
        });

        if (existingReview) {
            return NextResponse.json({ error: 'You have already reviewed this worker for this job' }, { status: 400 });
        }

        // Create the review
        const review = await Review.create({
            workerId,
            reviewerId: reviewer._id,
            jobId,
            rating,
            comment,
        });

        // Update worker's rating statistics
        const worker = await User.findById(workerId);
        if (worker) {
            const newTotalRatings = worker.totalRatings + 1;
            const newAverageRating = ((worker.averageRating * worker.totalRatings) + rating) / newTotalRatings;

            // Calculate trust score (0-100 based on ratings and count)
            const trustScore = Math.min(100, Math.round((newAverageRating / 5) * 50 + Math.min(50, newTotalRatings * 5)));

            // Auto-upgrade skill level based on ratings
            let skillLevel = worker.skillLevel;
            if (newTotalRatings >= 10 && newAverageRating >= 4.0 && skillLevel === 'beginner') {
                skillLevel = 'junior';
            } else if (newTotalRatings >= 25 && newAverageRating >= 4.5 && skillLevel === 'junior') {
                skillLevel = 'senior';
            }

            await User.findByIdAndUpdate(workerId, {
                totalRatings: newTotalRatings,
                averageRating: Math.round(newAverageRating * 10) / 10, // Round to 1 decimal
                trustScore,
                skillLevel,
            });
        }

        return NextResponse.json({ success: true, data: review });
    } catch (error) {
        console.error('Error creating review:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
