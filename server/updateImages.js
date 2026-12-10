require('dotenv').config();
const { connectDB, disconnectDB } = require('./config/db');
const Listing = require('./models/Listing');
const { assignRoomImages } = require('./utils/roomImageAssigner');

async function updateAllListingImages() {
  try {
    await connectDB();

    const listings = await Listing.find({})
      .select('_id title area propertyType bhk sharingOptions furnishing')
      .sort({ _id: 1 })
      .lean();

    if (listings.length === 0) {
      console.log('No listings found in database.');
      await disconnectDB();
      process.exit(0);
    }

    const bulkOps = listings.map((listing) => {
      const images = assignRoomImages(listing);
      return {
        updateOne: {
          filter: { _id: listing._id },
          update: { $set: { images } },
        },
      };
    });

    const result = await Listing.bulkWrite(bulkOps);
    console.log(
      `Updated images for ${result.modifiedCount || listings.length} of ${listings.length} listings in MongoDB.`
    );

    await disconnectDB();
    process.exit(0);
  } catch (err) {
    console.error('Failed to update listing images:', err);
    process.exit(1);
  }
}

updateAllListingImages();
