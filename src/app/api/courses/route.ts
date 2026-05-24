import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Course from '@/models/Course';
import initialCourses from '@/lib/initialCourses';

export async function GET() {
    try {
        await connectDB();
        
        let courses = await Course.find().sort({ createdAt: -1 });
        
        // Seed/Sync missing or changed courses
        const existingTitles = new Set(courses.map(c => c.title));
        const toCreate = [];
        const toUpdate = [];
        let hasChanges = false;

        for (const courseData of initialCourses) {
            if (!existingTitles.has(courseData.title)) {
                toCreate.push(courseData);
                hasChanges = true;
            } else {
                const existing = courses.find(c => c.title === courseData.title);
                const modulesChanged = JSON.stringify(existing?.modules) !== JSON.stringify(courseData.modules);
                if (existing && modulesChanged) {
                    toUpdate.push({ 
                        id: existing._id, 
                        modules: courseData.modules, 
                        duration: courseData.duration,
                        description: courseData.description 
                    });
                    hasChanges = true;
                }
            }
        }

        if (toCreate.length > 0) {
            await Course.insertMany(toCreate);
        }

        for (const update of toUpdate) {
            await Course.findByIdAndUpdate(update.id, { 
                modules: update.modules, 
                duration: update.duration,
                description: update.description
            });
        }

        if (hasChanges) {
            courses = await Course.find().sort({ createdAt: -1 });
        }
        
        return NextResponse.json({ success: true, data: courses });
    } catch (error) {
        console.error('Error fetching courses:', error);
        return NextResponse.json({ error: 'Failed to fetch courses' }, { status: 500 });
    }
}
