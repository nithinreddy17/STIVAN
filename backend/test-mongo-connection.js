require('dotenv').config();
const mongoose = require('mongoose');
async function check() {
  if (!process.env.MONGODB_URI) throw new Error('Missing database configuration');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  await mongoose.connection.db.admin().ping();
  console.log('MongoDB responded.');
}
check().catch(() => {
  console.error('Database check failed. Check local configuration.');
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
