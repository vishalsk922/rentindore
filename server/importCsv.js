require('dotenv').config();
const { connectDB, disconnectDB } = require('./config/db');
const { importListingsFromCsv } = require('./utils/csvImporter');

async function runImport() {
  try {
    await connectDB();
    const stats = await importListingsFromCsv({
      allowLiveGeocode: true,
      silent: false,
    });
    console.log('\n=== RentIndore CSV Import Completed ===');
    console.log(`Total CSV Rows : ${stats.totalRows}`);
    console.log(`Imported       : ${stats.imported}`);
    console.log(`Skipped        : ${stats.skipped}`);
    console.log('Skip Reasons   :', stats.reasons);
    console.log(
      `Geocoding      : live=${stats.geocodedLive}, cacheHits=${stats.geocacheHits}, fallbackApprox=${stats.fallbackCoords}`
    );
    await disconnectDB();
    process.exit(0);
  } catch (err) {
    console.error('CSV import failed:', err);
    process.exit(1);
  }
}

runImport();
