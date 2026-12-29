import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';

dotenv.config();

/**
 * Creates or updates the initial admin account using environment variables.
 * Run manually: npm run seed:admin
 *
 * Set these in server/.env (NEVER commit them):
 *   ADMIN_NAME=Association Admin
 *   ADMIN_EMAIL=admin@yourdomain.com
 *   ADMIN_PASSWORD=strong_password_here
 */
async function seedAdmin() {
  try {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    const name = process.env.ADMIN_NAME?.trim() || 'MIT Alumni Admin';

    if (!email || !password || password.length < 8) {
      throw new Error(
        'Please set ADMIN_EMAIL and ADMIN_PASSWORD (min 8 chars) in server/.env before running seed:admin.'
      );
    }

    await connectDB();

    const hashedPassword = await bcrypt.hash(password, 10);
    const existing = await User.findOne({ email });

    if (existing) {
      existing.name = name;
      existing.password = hashedPassword;
      existing.role = 'admin';
      existing.accountStatus = 'Verified';
      existing.isVerified = true;
      await existing.save();
      console.log(`Updated existing admin account: ${email}`);
    } else {
      await User.create({
        name,
        email,
        password: hashedPassword,
        role: 'admin',
        accountStatus: 'Verified',
        isVerified: true,
        department: 'Administration',
      });
      console.log(`Created admin account: ${email}`);
    }
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedAdmin();
