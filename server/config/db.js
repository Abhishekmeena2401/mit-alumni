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
    throw new Error('MONGODB_URI (or MONGO_URI) is not defined in environment variables.');
  }

  if (uri.includes('<db_password>')) {
    throw new Error('Replace <db_password> in MONGODB_URI with your actual MongoDB Atlas password.');
  }

  const connectOptions = {
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
  };

  connectionPromise = (async () => {
    try {
      const conn = await mongoose.connect(uri, connectOptions);
      console.log(`MongoDB connected: ${conn.connection.host}`);
      return conn;
    } catch (err) {
      // Retry with public DNS if Windows / ISP refuses SRV lookup
      if (err.code === 'ECONNREFUSED' || err.message?.includes('querySrv')) {
        try {
          dns.setServers(['8.8.8.8', '1.1.1.1']);
          const conn = await mongoose.connect(uri, connectOptions);
          console.log(`MongoDB connected: ${conn.connection.host}`);
          return conn;
        } catch (retryErr) {
          connectionPromise = null;
          throw retryErr;
        }
      }
      connectionPromise = null;
      throw err;
    }
  })();

  return connectionPromise;
}
