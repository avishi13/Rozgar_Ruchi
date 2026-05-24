import mongoose, { Schema, model, models } from 'mongoose';

const CourseSchema = new Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true }, // e.g., 'Cooking', 'Plumbing'
    duration: { type: String }, // e.g., '2 Hours'
    level: { type: String, enum: ['beginner', 'junior', 'senior'], default: 'beginner' },
    thumbnail: { type: String }, // URL or Base64
    instructor: { type: String },
    modules: [{
        title: { type: String },
        videoUrl: { type: String }, // YouTube ID or URL
        duration: { type: String }
    }],
    enrolledCount: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },
    isFree: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
});

const Course = models.Course || model('Course', CourseSchema);

export default Course;
