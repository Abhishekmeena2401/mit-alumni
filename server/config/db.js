import dns from 'dns';
import mongoose from 'mongoose';

export async function connectDB() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('MONGO_URI is not defined in server/.env');
  }

  if (uri.includes('<db_password>')) {
    throw new Error('Replace <db_password> in MONGO_URI with your actual MongoDB Atlas password.');
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    // Some Windows / ISP networks refuse SRV DNS lookups inside Node.js.
    // Retry once using public DNS servers (Google & Cloudflare).
    if (err.code === 'ECONNREFUSED' || err.message?.includes('querySrv')) {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
      const conn = await mongoose.connect(uri);
      console.log(`MongoDB connected: ${conn.connection.host}`);
      return conn;
    }
    throw err;
  }
}
