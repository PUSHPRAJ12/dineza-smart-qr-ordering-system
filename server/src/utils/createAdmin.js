
import mongoose from 'mongoose';
import env from '../config/env.js';
import User from '../models/User.js';

async function createAdmin() {
    try {
        const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

        if (!env.mongoUri) {
            throw new Error('MONGO_URI is missing.');
        }

        if (!ADMIN_NAME?.trim() || !ADMIN_EMAIL?.trim() || !ADMIN_PASSWORD) {
            throw new Error('Admin environment variables are missing.');
        }

        if (ADMIN_PASSWORD.length < 10) {
            throw new Error('Password must contain at least 10 characters.');
        }

        await mongoose.connect(env.mongoUri);

        const email = ADMIN_EMAIL.trim().toLowerCase();

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            throw new Error('This email already exists.');
        }

        const admin = await User.create({
            name: ADMIN_NAME.trim(),
            email,
            password: ADMIN_PASSWORD,
            role: 'admin',
            isActive: true,
        });

        console.log('Admin account created:', admin.email);
    } catch (error) {
        console.error('[Create Admin Error]:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

createAdmin();
