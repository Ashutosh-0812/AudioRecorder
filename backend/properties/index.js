const config = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGODB_ATLAS_URI || 'mongodb://127.0.0.1:27017/audio-recorder',
  jwt: {
    secret: process.env.JWT_SECRET || '',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
    folder: process.env.CLOUDINARY_FOLDER || 'audio-recordings'
  },
  openai: {
    apiKey: process.env.OPENAI_API_KEY || ''
  },
  sargam: {
    apiKey: process.env.SARGAM_API_KEY || ''
  }
};

module.exports = { config };
