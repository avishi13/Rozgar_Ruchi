import mongoose, { Schema, model, models } from 'mongoose';

const JobSchema = new Schema({
    title: { type: String, required: true },
    description: { type: String },
    salary: { type: String },
    location: { type: String },
    experience: { type: String },
    type: { type: String, enum: ['Full-time', 'Part-time', 'Contract'], default: 'Full-time' },
    postedBy: { type: String, required: true }, // Mobile number of recruiter
    status: { type: String, enum: ['Active', 'Closed'], default: 'Active' },
    serviceCategory: { type: String }, // AI-suggested or manual: Plumbing, Electrical, etc.
    skillLevelRequired: { type: String, enum: ['beginner', 'junior', 'senior', 'any'], default: 'any' },
    createdAt: { type: Date, default: Date.now },
});

const Job = models.Job || model('Job', JobSchema);

export default Job;
