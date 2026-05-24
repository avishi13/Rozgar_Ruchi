import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import connectDB from '@/lib/db';
import User from '@/models/User';

// GET - Get available senior mentors OR get user's mentorship info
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

        const currentUser = await User.findOne({ mobile })
            .populate('mentorId', 'name mobile skillLevel averageRating profilePicture location')
            .populate('mentees', 'name mobile skillLevel averageRating profilePicture location');

        if (!currentUser) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const { searchParams } = new URL(request.url);
        const action = searchParams.get('action');

        if (action === 'available-mentors') {
            // Get all senior workers who are available for mentoring
            const mentors = await User.find({
                role: 'worker',
                skillLevel: 'senior',
                isMentorAvailable: true,
                status: 'active',
                _id: { $ne: currentUser._id }
            }).select('name mobile averageRating totalRatings profilePicture location mentees mentorshipPoints');

            return NextResponse.json({
                success: true,
                data: mentors.map(m => ({
                    ...m.toObject(),
                    menteesCount: m.mentees?.length || 0
                }))
            });
        }

        // Return current user's mentorship info
        return NextResponse.json({
            success: true,
            data: {
                isSenior: currentUser.skillLevel === 'senior',
                mentor: currentUser.mentorId,
                mentees: currentUser.mentees || [],
                mentorshipPoints: currentUser.mentorshipPoints || 0,
                isMentorAvailable: currentUser.isMentorAvailable || false
            }
        });
    } catch (error) {
        console.error('Error in mentorship GET:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// POST - Request mentorship or toggle availability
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

        const currentUser = await User.findOne({ mobile });
        if (!currentUser) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const { action, mentorId } = await request.json();

        if (action === 'toggle-availability') {
            // Senior toggles their mentorship availability
            if (currentUser.skillLevel !== 'senior') {
                return NextResponse.json({ error: 'Only seniors can become mentors' }, { status: 400 });
            }

            currentUser.isMentorAvailable = !currentUser.isMentorAvailable;
            await currentUser.save();

            return NextResponse.json({
                success: true,
                message: currentUser.isMentorAvailable ? 'You are now accepting mentees' : 'You are no longer accepting mentees',
                isMentorAvailable: currentUser.isMentorAvailable
            });
        }

        if (action === 'request-mentor') {
            // Junior/Beginner requests a mentor
            if (currentUser.skillLevel === 'senior') {
                return NextResponse.json({ error: 'Seniors cannot request mentors' }, { status: 400 });
            }

            if (currentUser.mentorId) {
                return NextResponse.json({ error: 'You already have a mentor' }, { status: 400 });
            }

            const mentor = await User.findById(mentorId);
            if (!mentor || mentor.skillLevel !== 'senior' || !mentor.isMentorAvailable) {
                return NextResponse.json({ error: 'Mentor not available' }, { status: 400 });
            }

            // Assign mentor to user
            currentUser.mentorId = mentor._id;
            await currentUser.save();

            // Add user to mentor's mentees list and give points
            mentor.mentees = mentor.mentees || [];
            mentor.mentees.push(currentUser._id);
            mentor.mentorshipPoints = (mentor.mentorshipPoints || 0) + 10; // 10 points per new mentee
            await mentor.save();

            return NextResponse.json({
                success: true,
                message: `${mentor.name} is now your mentor!`,
                mentor: {
                    _id: mentor._id,
                    name: mentor.name,
                    mobile: mentor.mobile,
                    averageRating: mentor.averageRating
                }
            });
        }

        if (action === 'leave-mentor') {
            // Junior/Beginner leaves their mentor
            if (!currentUser.mentorId) {
                return NextResponse.json({ error: 'You do not have a mentor' }, { status: 400 });
            }

            const mentor = await User.findById(currentUser.mentorId);
            if (mentor) {
                mentor.mentees = mentor.mentees?.filter((id: any) => id.toString() !== currentUser._id.toString()) || [];
                await mentor.save();
            }

            currentUser.mentorId = undefined;
            await currentUser.save();

            return NextResponse.json({
                success: true,
                message: 'You have left your mentor'
            });
        }

        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    } catch (error) {
        console.error('Error in mentorship POST:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
