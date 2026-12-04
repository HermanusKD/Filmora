const app = require('./app');
const connectDB = require('./config/db');

async function start() {
  if (!process.env.JWT_SECRET ||
      (process.env.NODE_ENV === 'production' && Buffer.byteLength(process.env.JWT_SECRET) < 32)) {
    throw new Error('JWT_SECRET must be configured (at least 32 bytes in production)');
  }
  await connectDB();
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`Server running on port ${port}`));
}
start().catch(error => {
  console.error('Server startup failed:', error.name, error.message.startsWith('JWT_SECRET') ? error.message : '');
  process.exit(1);
});
