require('dotenv').config();
const { connectDB, disconnectDB } = require('./config/db');
const { seedDatabase } = require('./utils/seedData');

async function runSeed() {
  try {
    await connectDB();
    const result = await seedDatabase({ clearExisting: true, silent: false });
    console.log('Seed completed successfully:', result);
    await disconnectDB();
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
}

runSeed();
