const dotenv = require('dotenv');

dotenv.config();

const { createApp } = require('./startup/app');
const { connectDatabase } = require('./database');
const { config } = require('./properties');

async function bootstrap() {
  await connectDatabase(config.mongoUri);

  const app = createApp();
  app.listen(config.port, () => {
    console.log(`Server is running on port ${config.port}`);
  });
}

bootstrap().catch((error) => {
  console.error('Failed to start server', error);
  process.exit(1);
});
