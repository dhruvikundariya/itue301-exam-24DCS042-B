require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const connectDatabase = require('../src/config/database');
const Customer = require('../src/models/Customer');
const Hub = require('../src/models/Hub');
const mongoose = require('mongoose');

const demoHubs = [
  { name: 'Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'West Hub', city: 'Surat', pincode: '395003', isOperational: true },
  { name: 'North Hub', city: 'Vadodara', pincode: '390001', isOperational: false }
];

async function seedData() {
  await connectDatabase();
  for (const hub of demoHubs) {
    await Hub.updateOne({ name: hub.name, city: hub.city }, { $setOnInsert: hub }, { upsert: true });
  }
  console.log(`Seeded ${demoHubs.length} demo hubs`);

  const { SEED_AGENT_EMAIL, SEED_AGENT_PASSWORD, SEED_AGENT_NAME } = process.env;
  if (SEED_AGENT_EMAIL || SEED_AGENT_PASSWORD) {
    if (!SEED_AGENT_EMAIL || !SEED_AGENT_PASSWORD || !SEED_AGENT_NAME) {
      throw new Error('Set SEED_AGENT_EMAIL, SEED_AGENT_PASSWORD, and SEED_AGENT_NAME together to create an agent');
    }
    const existingAgent = await Customer.findOne({ email: SEED_AGENT_EMAIL.toLowerCase() });
    if (existingAgent) {
      console.log('Agent account already exists; leaving it unchanged');
    } else {
      await Customer.create({
        name: SEED_AGENT_NAME,
        email: SEED_AGENT_EMAIL,
        password: SEED_AGENT_PASSWORD,
        role: 'agent'
      });
      console.log(`Created agent account ${SEED_AGENT_EMAIL}`);
    }
  }
}

seedData()
  .catch((error) => {
    console.error('Unable to seed data:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => mongoose.disconnect());
