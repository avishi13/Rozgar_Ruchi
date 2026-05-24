import mongoose, { Schema, model, models } from 'mongoose';

const ReviewSchema = new Schema({
    workerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    reviewerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    jobId: { type: Schema.Types.ObjectId, ref: 'Job' },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String },
    createdAt: { type: Date, default: Date.now },
});

// Index to prevent duplicate reviews for the same job
ReviewSchema.index({ workerId: 1, reviewerId: 1, jobId: 1 }, { unique: true });

const Review = models.Review || model('Review', ReviewSchema);

export default Review;
