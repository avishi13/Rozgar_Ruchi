import mongoose, { Schema, model, models } from 'mongoose';

const ApplicationSchema = new Schema({
    jobId: { type: Schema.Types.ObjectId, ref: 'Job', required: true },
    applicantMobile: { type: String, required: true },
    status: { type: String, enum: ['Pending', 'Shortlisted', 'Hired', 'Rejected', 'In Progress', 'Completed'], default: 'Pending' },
    appliedAt: { type: Date, default: Date.now },
    startedAt: { type: Date },   // When work began (In Progress)
    completedAt: { type: Date },  // When work finished (Completed)
});

const Application = models.Application || model('Application', ApplicationSchema);

export default Application;
