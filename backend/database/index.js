const mongoose = require('mongoose');

async function connectDatabase(uri) {
  if (!uri) {
    throw new Error('MONGODB_ATLAS_URI is not configured');
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);

  const { User } = require('../modules/register/dao/user.model');
  const { Recording } = require('../modules/recordings/dao/recording.model');

  await Promise.all([
    User.createCollection(),
    Recording.createCollection(),
    User.init(),
    Recording.init()
  ]);

  console.log('Connected to MongoDB and ensured collections exist');
}

module.exports = { connectDatabase };
