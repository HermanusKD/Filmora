const mongoose = require('mongoose');
let mongoMemoryServer;

const connectDB = async () => {
  if (process.env.MONGODB_URI) {
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });
    console.log('MongoDB connected successfully');
    return;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('MONGODB_URI must be configured in production');
  }
  const { MongoMemoryReplSet } = require('mongodb-memory-server');
  mongoMemoryServer = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  await mongoose.connect(mongoMemoryServer.getUri(), { dbName: 'filmora' });
  console.log('MongoDB connected successfully with in-memory replica set');
};
module.exports = connectDB;
