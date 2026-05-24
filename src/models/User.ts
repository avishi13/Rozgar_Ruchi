import mongoose, { Schema, model, models } from 'mongoose';

const UserSchema = new Schema({
    mobile: { type: String, required: true, unique: true },
    role: { type: String, enum: ['worker', 'recruiter', 'admin'], default: 'worker' },
    name: { type: String },
    businessName: { type: String },
    profilePicture: { type: String }, // Base64 or URL
    location: { type: String },
    experience: { type: String },
    skills: [{ type: String }],
    skillLevel: { type: String, enum: ['beginner', 'junior', 'senior'], default: 'beginner' },
    trustScore: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0 },
    totalRatings: { type: Number, default: 0 },
    mentorId: { type: Schema.Types.ObjectId, ref: 'User' }, // For juniors/beginners - their senior mentor
    mentees: [{ type: Schema.Types.ObjectId, ref: 'User' }], // For seniors - list of mentees
    mentorshipPoints: { type: Number, default: 0 }, // Incentive points for seniors
    isMentorAvailable: { type: Boolean, default: false }, // Whether senior is accepting mentees
    status: { type: String, enum: ['active', 'suspended'], default: 'active' },
    createdAt: { type: Date, default: Date.now },
});

const User = models.User || model('User', UserSchema);

export default User;
