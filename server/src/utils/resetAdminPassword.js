
import mongoose from 'mongoose';
import env from '../config/env.js';
import User from '../models/User.js';

async function resetAdminPassword() {
    try {
        const email = 'admin@example.com';
        const newPassword = process.env.NEW_ADMIN_PASSWORD;

        if (!newPassword || newPassword.length < 10) {
            throw new Error('Password must contain at least 10 characters.');
        }

        await mongoose.connect(env.mongoUri);

        const admin = await User.findOne({ email }).select('+password');

        if (!admin) {
            throw new Error('Admin account not found.');
        }

        admin.password = newPassword;
        await admin.save();

        console.log('Admin password reset successfully.');
    } catch (error) {
        console.error('[Password Reset]', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

resetAdminPassword();
