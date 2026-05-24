import mongoose, { Schema, model, models } from 'mongoose';

const OTPSchema = new Schema({
    mobile: { type: String, required: true, unique: true },
    otp: { type: String, required: true },
    role: { type: String, default: 'worker' },
    expires: { type: Date, required: true },
});

// TTL Index to automatically delete expired OTPs
OTPSchema.index({ expires: 1 }, { expireAfterSeconds: 0 });

const OTP = models.OTP || model('OTP', OTPSchema);

export default OTP;
