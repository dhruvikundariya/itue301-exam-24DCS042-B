require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const app = require('./app');
const connectDatabase = require('./config/database');
const parcelEvents = require('./events/parcelEvents');
const registerNotificationListener = require('./listeners/notificationListener');
const { invalidateHubs } = require('./cache/hubsCache');

const port = Number(process.env.PORT) || 5000;

async function startServer() {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is required');
  await connectDatabase();
  registerNotificationListener();
  parcelEvents.on('hubs-updated', invalidateHubs);
  app.listen(port, () => console.log(`SwiftParcel API listening on port ${port}`));
}

startServer().catch((error) => {
  console.error('Unable to start server:', error.message);
  process.exitCode = 1;
});
