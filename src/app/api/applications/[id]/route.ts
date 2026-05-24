import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Application from '@/models/Application';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        await connectDB();
        const { id } = await params;
        const { status } = await request.json();

        if (!status) {
            return NextResponse.json({ error: 'Status is required' }, { status: 400 });
        }

        const validStatuses = ['Pending', 'Shortlisted', 'Hired', 'Rejected', 'In Progress', 'Completed'];
        if (!validStatuses.includes(status)) {
            return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
        }

        // Build update object with automatic timestamps
        const updateData: any = { status };
        if (status === 'In Progress') {
            updateData.startedAt = new Date();
        } else if (status === 'Completed') {
            updateData.completedAt = new Date();
        }

        const application = await Application.findByIdAndUpdate(
            id,
            updateData,
            { new: true }
        );

        if (!application) {
            return NextResponse.json({ error: 'Application not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true, data: application });
    } catch (error) {
        console.error('Error updating application:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
