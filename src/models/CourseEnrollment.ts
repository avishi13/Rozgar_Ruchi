import mongoose, { Schema, model, models } from 'mongoose';

const CourseEnrollmentSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    courseId: { type: String, required: true }, // Stored as string for flexibility with ObjectId.toString()
    completedLectures: [{ type: Number }], // Array of lecture indices
    progress: { type: Number, default: 0 }, // 0-100
    completedAt: { type: Date },
    certificateIssued: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
});

// Unique constraint: one enrollment per user per course
CourseEnrollmentSchema.index({ userId: 1, courseId: 1 }, { unique: true });

const CourseEnrollment = models.CourseEnrollment || model('CourseEnrollment', CourseEnrollmentSchema);

export default CourseEnrollment;
