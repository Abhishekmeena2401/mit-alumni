import dns from 'dns';
import mongoose from 'mongoose';

let connectionPromise = null;

export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('MONGO_URI is not defined in environment variables.');
  }

  if (uri.includes('<db_password>')) {
    throw new Error('Replace <db_password> in MONGO_URI with your actual MongoDB Atlas password.');
  }

  connectionPromise = (async () => {
    try {
      const conn = await mongoose.connect(uri);
      console.log(`MongoDB connected: ${conn.connection.host}`);
      return conn;
    } catch (err) {
      // Retry with public DNS if Windows / ISP refuses SRV lookup
      if (err.code === 'ECONNREFUSED' || err.message?.includes('querySrv')) {
        dns.setServers(['8.8.8.8', '1.1.1.1']);
        const conn = await mongoose.connect(uri);
        console.log(`MongoDB connected: ${conn.connection.host}`);
        return conn;
      }
      connectionPromise = null;
      throw err;
    }
  })();

  return connectionPromise;
}
