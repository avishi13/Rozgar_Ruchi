import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import connectDB from '@/lib/db';
import CourseEnrollment from '@/models/CourseEnrollment';
import User from '@/models/User';

import Course from '@/models/Course';

// GET - Fetch user's course progress
export async function GET(request: Request) {
    try {
        await connectDB();

        const cookieStore = await cookies();
        const token = cookieStore.get('auth-token');

        if (!token) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const tokenParts = token.value.split('-');
        const mobile = tokenParts[3];

        const user = await User.findOne({ mobile });
        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const { searchParams } = new URL(request.url);
        const courseId = searchParams.get('courseId');

        if (courseId) {
            // Get specific course enrollment
            const enrollment = await CourseEnrollment.findOne({ userId: user._id, courseId });
            return NextResponse.json({ success: true, data: enrollment });
        } else {
            // Get all enrollments for the user
            const enrollments = await CourseEnrollment.find({ userId: user._id });
            return NextResponse.json({ success: true, data: enrollments });
        }
    } catch (error) {
        console.error('Error fetching course progress:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// POST - Enroll in a course or update progress
export async function POST(request: Request) {
    try {
        await connectDB();

        const cookieStore = await cookies();
        const token = cookieStore.get('auth-token');

        if (!token) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const tokenParts = token.value.split('-');
        const mobile = tokenParts[3];

        const user = await User.findOne({ mobile });
        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const { courseId, lectureId, action } = await request.json();

        if (!courseId) {
            return NextResponse.json({ error: 'courseId is required' }, { status: 400 });
        }

        const course = await Course.findById(courseId);
        if (!course) {
            return NextResponse.json({ error: 'Course not found' }, { status: 404 });
        }

        // Find or create enrollment
        let enrollment = await CourseEnrollment.findOne({ userId: user._id, courseId });

        if (!enrollment) {
            // Create new enrollment
            enrollment = await CourseEnrollment.create({
                userId: user._id,
                courseId,
                completedLectures: [],
                progress: 0,
            });
        }

        // If a lecture is being marked complete/incomplete
        if (lectureId !== undefined) {
            const completedSet = new Set(enrollment.completedLectures);

            if (action === 'complete') {
                completedSet.add(lectureId);
            } else if (action === 'uncomplete') {
                completedSet.delete(lectureId);
            } else {
                // Toggle
                if (completedSet.has(lectureId)) {
                    completedSet.delete(lectureId);
                } else {
                    completedSet.add(lectureId);
                }
            }

            enrollment.completedLectures = Array.from(completedSet);
            enrollment.progress = Math.round((completedSet.size / course.modules.length) * 100);

            // Check if course is now complete
            if (enrollment.progress === 100 && !enrollment.completedAt) {
                enrollment.completedAt = new Date();
            }

            await enrollment.save();
        }

        return NextResponse.json({ success: true, data: enrollment });
    } catch (error) {
        console.error('Error updating course progress:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
