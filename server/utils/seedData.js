const User = require('../models/User');
const Listing = require('../models/Listing');
const Review = require('../models/Review');
const VisitRequest = require('../models/VisitRequest');

const UNSPLASH_IMAGES = {
  PG: [
    'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80',
  ],
  Flat: [
    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80',
  ],
  Room: [
    'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=900&q=80',
  ],
  Hostel: [
    'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=900&q=80',
  ],
  House: [
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=80',
  ],
};

const INDORE_LOCALITIES = [
  { area: 'Park Road', lat: 22.7248, lng: 75.8725, street: 'Near SGSITS Main Gate, Park Road' },
  { area: 'Navlakha', lat: 22.7072, lng: 75.8778, street: 'Navlakha Square, Ring Road' },
  { area: 'Vijay Nagar', lat: 22.7533, lng: 75.8937, street: 'Near Sayaji Hotel, Vijay Nagar' },
  { area: 'Palasia', lat: 22.7245, lng: 75.8839, street: 'New Palasia Main Road' },
  { area: 'Bhawarkuan', lat: 22.6908, lng: 75.8644, street: 'Near Holkar Science College, Bhawarkuan' },
  { area: 'Rajendra Nagar', lat: 22.6775, lng: 75.8295, street: 'Rajendra Nagar Sector B' },
  { area: 'Geeta Bhawan', lat: 22.7191, lng: 75.8819, street: 'Geeta Bhawan Square, AB Road' },
  { area: 'Sapna Sangeeta', lat: 22.7024, lng: 75.8707, street: 'Sapna Sangeeta Talkies Road' },
  { area: 'AB Road', lat: 22.7392, lng: 75.8891, street: 'Agra Bombay Road, Near C21 Mall' },
  { area: 'Bhanwarkuan', lat: 22.6889, lng: 75.8659, street: 'Bhanwarkuan Main Square, Tower Chouraha' },
  { area: 'Old Palasia', lat: 22.7285, lng: 75.886, street: 'Old Palasia Lane 3, Near Saket' },
  { area: 'Scheme 54', lat: 22.7485, lng: 75.895, street: 'Scheme No. 54, Vijay Nagar' },
  { area: 'MR-10', lat: 22.7625, lng: 75.8915, street: 'MR-10 Road, Near Brilliant Convention' },
  { area: 'Rau', lat: 22.6345, lng: 75.8056, street: 'Rau Pithampur Road, Near IIM Indore' },
  { area: 'Super Corridor', lat: 22.7555, lng: 75.7985, street: 'Super Corridor, Near TCS & Infosys Campus' },
  { area: 'LIG Colony', lat: 22.7351, lng: 75.8898, street: 'LIG Link Road, Near MIG Thana' },
];

const LISTING_TEMPLATES = [
  // Near SGSITS / Park Road / Geeta Bhawan / Palasia (8)
  { title: 'SGSITS Walkable Scholars PG', area: 'Park Road', type: 'PG', bhk: '1 Bed', rent: 5500, deposit: 5500, maint: 0, elec: true, furn: 'Furnished', gender: 'Male', amenities: ['WiFi', 'Meals', 'Laundry', 'Water Purifier', 'CCTV', 'Power Backup'], verified: true },
  { title: 'Malwa Girls Residency near SGSITS', area: 'Park Road', type: 'Hostel', bhk: '2 Sharing', rent: 6500, deposit: 6500, maint: 0, elec: true, furn: 'Furnished', gender: 'Female', amenities: ['WiFi', 'Meals', 'CCTV', 'Laundry', 'Water Purifier', 'Attached Bathroom', 'Power Backup'], verified: true },
  { title: 'Park Road Studio Room for Students', area: 'Park Road', type: 'Room', bhk: '1 RK', rent: 6200, deposit: 6000, maint: 300, elec: false, furn: 'Semi', gender: 'Any', amenities: ['WiFi', 'Parking', 'Water Purifier', 'Attached Bathroom'], verified: true },
  { title: 'Geeta Bhawan Executive 1BHK Flat', area: 'Geeta Bhawan', type: 'Flat', bhk: '1 BHK', rent: 11500, deposit: 20000, maint: 800, elec: false, furn: 'Furnished', gender: 'Any', amenities: ['WiFi', 'AC', 'Parking', 'Power Backup', 'CCTV', 'Water Purifier'], verified: true },
  { title: 'Geeta Bhawan Boys Mess & PG', area: 'Geeta Bhawan', type: 'PG', bhk: '2 Sharing', rent: 5800, deposit: 5000, maint: 0, elec: true, furn: 'Furnished', gender: 'Male', amenities: ['WiFi', 'Meals', 'Water Purifier', 'Laundry'], verified: false },
  { title: 'New Palasia Sunlight 2BHK Apartment', area: 'Palasia', type: 'Flat', bhk: '2 BHK', rent: 18500, deposit: 35000, maint: 1200, elec: false, furn: 'Furnished', gender: 'Any', amenities: ['WiFi', 'AC', 'Parking', 'Power Backup', 'CCTV', 'Attached Bathroom'], verified: true },
  { title: 'Palasia Heritage Private Room', area: 'Palasia', type: 'Room', bhk: '1 RK', rent: 7500, deposit: 7500, maint: 500, elec: false, furn: 'Furnished', gender: 'Female', amenities: ['WiFi', 'AC', 'Attached Bathroom', 'Water Purifier', 'CCTV'], verified: true },
  { title: 'Old Palasia Serenity 2BHK Flat', area: 'Old Palasia', type: 'Flat', bhk: '2 BHK', rent: 21000, deposit: 40000, maint: 1500, elec: false, furn: 'Furnished', gender: 'Any', amenities: ['AC', 'Parking', 'Gym', 'Power Backup', 'CCTV', 'Attached Bathroom'], verified: true },

  // Old Palasia & LIG Colony (6)
  { title: 'Old Palasia Student Corner 1BHK', area: 'Old Palasia', type: 'Flat', bhk: '1 BHK', rent: 12000, deposit: 20000, maint: 600, elec: false, furn: 'Semi', gender: 'Any', amenities: ['WiFi', 'Parking', 'Water Purifier', 'Attached Bathroom'], verified: true },
  { title: 'Saket Square Girls Deluxe PG', area: 'Old Palasia', type: 'PG', bhk: '1 Bed', rent: 8200, deposit: 8000, maint: 0, elec: true, furn: 'Furnished', gender: 'Female', amenities: ['WiFi', 'Meals', 'AC', 'Laundry', 'CCTV', 'Water Purifier', 'Attached Bathroom'], verified: true },
  { title: 'LIG Colony Cozy 1BHK Flat', area: 'LIG Colony', type: 'Flat', bhk: '1 BHK', rent: 9500, deposit: 15000, maint: 500, elec: false, furn: 'Semi', gender: 'Any', amenities: ['Parking', 'Water Purifier', 'Power Backup'], verified: true },
  { title: 'LIG Square Budget Boys PG', area: 'LIG Colony', type: 'PG', bhk: '2 Sharing', rent: 4800, deposit: 4500, maint: 0, elec: true, furn: 'Furnished', gender: 'Male', amenities: ['WiFi', 'Meals', 'Water Purifier'], verified: false },
  { title: 'MIG-LIG Independent Room with Balcony', area: 'LIG Colony', type: 'Room', bhk: '1 RK', rent: 6000, deposit: 6000, maint: 200, elec: false, furn: 'Semi', gender: 'Any', amenities: ['WiFi', 'Parking', 'Attached Bathroom'], verified: true },
  { title: 'LIG Family & Professionals 2BHK', area: 'LIG Colony', type: 'Flat', bhk: '2 BHK', rent: 14500, deposit: 25000, maint: 800, elec: false, furn: 'Unfurnished', gender: 'Any', amenities: ['Parking', 'Power Backup', 'CCTV'], verified: false },

  // Vijay Nagar, Scheme 54, AB Road, MR-10 (14)
  { title: 'Vijay Nagar IT Park Executive PG', area: 'Vijay Nagar', type: 'PG', bhk: '1 Bed', rent: 8800, deposit: 8800, maint: 0, elec: true, furn: 'Furnished', gender: 'Any', amenities: ['WiFi', 'Meals', 'AC', 'Laundry', 'Gym', 'CCTV', 'Power Backup', 'Attached Bathroom'], verified: true },
  { title: 'Sayaji Front Luxury 2BHK Condo', area: 'Vijay Nagar', type: 'Flat', bhk: '2 BHK', rent: 24000, deposit: 45000, maint: 1800, elec: false, furn: 'Furnished', gender: 'Any', amenities: ['WiFi', 'AC', 'Parking', 'Gym', 'Power Backup', 'CCTV', 'Attached Bathroom'], verified: true },
  { title: 'Vijay Nagar Techies 1BHK Studio', area: 'Vijay Nagar', type: 'Flat', bhk: '1 BHK', rent: 13500, deposit: 25000, maint: 1000, elec: false, furn: 'Furnished', gender: 'Any', amenities: ['WiFi', 'AC', 'Parking', 'Power Backup', 'Attached Bathroom'], verified: true },
  { title: 'Vijay Nagar Women Co-Living Hostel', area: 'Vijay Nagar', type: 'Hostel', bhk: '2 Sharing', rent: 7500, deposit: 7500, maint: 0, elec: true, furn: 'Furnished', gender: 'Female', amenities: ['WiFi', 'Meals', 'CCTV', 'Laundry', 'Power Backup', 'Water Purifier'], verified: true },
  { title: 'Scheme 54 Modern 2BHK Residence', area: 'Scheme 54', type: 'Flat', bhk: '2 BHK', rent: 19000, deposit: 35000, maint: 1200, elec: false, furn: 'Furnished', gender: 'Any', amenities: ['AC', 'Parking', 'Power Backup', 'CCTV', 'Attached Bathroom'], verified: true },
  { title: 'Scheme 54 Premium Single Room', area: 'Scheme 54', type: 'Room', bhk: '1 RK', rent: 8500, deposit: 8500, maint: 400, elec: false, furn: 'Furnished', gender: 'Male', amenities: ['WiFi', 'AC', 'Parking', 'Attached Bathroom', 'Water Purifier'], verified: true },
  { title: 'Scheme 54 Independent Duplex House', area: 'Scheme 54', type: 'House', bhk: '3 BHK', rent: 25000, deposit: 50000, maint: 500, elec: false, furn: 'Semi', gender: 'Any', amenities: ['Parking', 'Power Backup', 'Water Purifier', 'Attached Bathroom'], verified: true },
  { title: 'Scheme 54 Comfort Boys PG', area: 'Scheme 54', type: 'PG', bhk: '2 Sharing', rent: 6500, deposit: 6500, maint: 0, elec: true, furn: 'Furnished', gender: 'Male', amenities: ['WiFi', 'Meals', 'Laundry', 'Water Purifier', 'CCTV'], verified: false },
  { title: 'AB Road C21 Mall View 1BHK', area: 'AB Road', type: 'Flat', bhk: '1 BHK', rent: 12500, deposit: 24000, maint: 900, elec: false, furn: 'Furnished', gender: 'Any', amenities: ['WiFi', 'AC', 'Parking', 'Power Backup', 'CCTV'], verified: true },
  { title: 'AB Road Corporate 2BHK Suite', area: 'AB Road', type: 'Flat', bhk: '2 BHK', rent: 22000, deposit: 40000, maint: 1500, elec: false, furn: 'Furnished', gender: 'Any', amenities: ['AC', 'Parking', 'Gym', 'Power Backup', 'CCTV', 'Attached Bathroom'], verified: true },
  { title: 'AB Road Metro-Link Budget PG', area: 'AB Road', type: 'PG', bhk: '2 Sharing', rent: 5900, deposit: 5000, maint: 0, elec: true, furn: 'Furnished', gender: 'Male', amenities: ['WiFi', 'Meals', 'Water Purifier', 'CCTV'], verified: false },
  { title: 'MR-10 Brilliant Hub 2BHK Flat', area: 'MR-10', type: 'Flat', bhk: '2 BHK', rent: 16500, deposit: 30000, maint: 1000, elec: false, furn: 'Semi', gender: 'Any', amenities: ['Parking', 'Power Backup', 'CCTV', 'Attached Bathroom'], verified: true },
  { title: 'MR-10 Smart Co-Living PG', area: 'MR-10', type: 'PG', bhk: '1 Bed', rent: 7200, deposit: 7000, maint: 0, elec: true, furn: 'Furnished', gender: 'Any', amenities: ['WiFi', 'Meals', 'Laundry', 'Power Backup', 'Water Purifier'], verified: true },
  { title: 'MR-10 Peaceful 1BHK Apartment', area: 'MR-10', type: 'Flat', bhk: '1 BHK', rent: 10500, deposit: 18000, maint: 600, elec: false, furn: 'Semi', gender: 'Any', amenities: ['Parking', 'Water Purifier', 'Attached Bathroom'], verified: false },

  // Bhawarkuan, Bhanwarkuan, Navlakha, Sapna Sangeeta (12)
  { title: 'Bhawarkuan Aspirants Library PG', area: 'Bhawarkuan', type: 'PG', bhk: '2 Sharing', rent: 4500, deposit: 4500, maint: 0, elec: true, furn: 'Furnished', gender: 'Male', amenities: ['WiFi', 'Meals', 'Water Purifier', 'Power Backup'], verified: true },
  { title: 'Bhawarkuan Girls Safe Haven Hostel', area: 'Bhawarkuan', type: 'Hostel', bhk: '2 Sharing', rent: 5200, deposit: 5000, maint: 0, elec: true, furn: 'Furnished', gender: 'Female', amenities: ['WiFi', 'Meals', 'CCTV', 'Laundry', 'Water Purifier', 'Power Backup'], verified: true },
  { title: 'Bhawarkuan Coaching Hub 1RK Room', area: 'Bhawarkuan', type: 'Room', bhk: '1 RK', rent: 5000, deposit: 5000, maint: 250, elec: false, furn: 'Unfurnished', gender: 'Male', amenities: ['Water Purifier', 'Parking'], verified: false },
  { title: 'Bhanwarkuan DAVV Walkable Hostel', area: 'Bhanwarkuan', type: 'Hostel', bhk: '3 Sharing', rent: 4200, deposit: 4000, maint: 0, elec: true, furn: 'Furnished', gender: 'Male', amenities: ['WiFi', 'Meals', 'Water Purifier', 'CCTV'], verified: true },
  { title: 'Bhanwarkuan Girls Studio PG', area: 'Bhanwarkuan', type: 'PG', bhk: '1 Bed', rent: 6800, deposit: 6500, maint: 0, elec: true, furn: 'Furnished', gender: 'Female', amenities: ['WiFi', 'Meals', 'CCTV', 'Attached Bathroom', 'Water Purifier'], verified: true },
  { title: 'Bhanwarkuan 1BHK Student Flat', area: 'Bhanwarkuan', type: 'Flat', bhk: '1 BHK', rent: 8500, deposit: 15000, maint: 400, elec: false, furn: 'Semi', gender: 'Any', amenities: ['WiFi', 'Parking', 'Attached Bathroom'], verified: false },
  { title: 'Navlakha Garden View 1BHK', area: 'Navlakha', type: 'Flat', bhk: '1 BHK', rent: 9000, deposit: 16000, maint: 500, elec: false, furn: 'Semi', gender: 'Any', amenities: ['Parking', 'Water Purifier', 'Power Backup', 'Attached Bathroom'], verified: true },
  { title: 'Navlakha Transit Boys PG', area: 'Navlakha', type: 'PG', bhk: '2 Sharing', rent: 5100, deposit: 5000, maint: 0, elec: true, furn: 'Furnished', gender: 'Male', amenities: ['WiFi', 'Meals', 'Laundry', 'Water Purifier'], verified: true },
  { title: 'Navlakha Spacious 2BHK Home', area: 'Navlakha', type: 'House', bhk: '2 BHK', rent: 14000, deposit: 25000, maint: 0, elec: false, furn: 'Semi', gender: 'Any', amenities: ['Parking', 'Water Purifier', 'Attached Bathroom'], verified: false },
  { title: 'Sapna Sangeeta Urban 2BHK Flat', area: 'Sapna Sangeeta', type: 'Flat', bhk: '2 BHK', rent: 16000, deposit: 30000, maint: 1000, elec: false, furn: 'Furnished', gender: 'Any', amenities: ['WiFi', 'AC', 'Parking', 'CCTV', 'Power Backup'], verified: true },
  { title: 'Sapna Sangeeta Girls Comfort PG', area: 'Sapna Sangeeta', type: 'PG', bhk: '2 Sharing', rent: 6400, deposit: 6000, maint: 0, elec: true, furn: 'Furnished', gender: 'Female', amenities: ['WiFi', 'Meals', 'CCTV', 'Laundry', 'Water Purifier'], verified: true },
  { title: 'Sapna Sangeeta Quiet 1RK Room', area: 'Sapna Sangeeta', type: 'Room', bhk: '1 RK', rent: 6500, deposit: 6500, maint: 300, elec: false, furn: 'Furnished', gender: 'Any', amenities: ['WiFi', 'Attached Bathroom', 'Water Purifier'], verified: false },

  // Rajendra Nagar, Rau, Super Corridor (10)
  { title: 'Rajendra Nagar Family 2BHK House', area: 'Rajendra Nagar', type: 'House', bhk: '2 BHK', rent: 13000, deposit: 24000, maint: 0, elec: false, furn: 'Semi', gender: 'Any', amenities: ['Parking', 'Water Purifier', 'Attached Bathroom'], verified: true },
  { title: 'Rajendra Nagar Affordable 1BHK', area: 'Rajendra Nagar', type: 'Flat', bhk: '1 BHK', rent: 7500, deposit: 14000, maint: 300, elec: false, furn: 'Unfurnished', gender: 'Any', amenities: ['Parking', 'Water Purifier'], verified: true },
  { title: 'Rajendra Nagar Boys Hostel', area: 'Rajendra Nagar', type: 'Hostel', bhk: '2 Sharing', rent: 4400, deposit: 4000, maint: 0, elec: true, furn: 'Furnished', gender: 'Male', amenities: ['WiFi', 'Meals', 'Parking', 'Water Purifier'], verified: false },
  { title: 'Rau IIM Corridor Scholars PG', area: 'Rau', type: 'PG', bhk: '1 Bed', rent: 6000, deposit: 6000, maint: 0, elec: true, furn: 'Furnished', gender: 'Any', amenities: ['WiFi', 'Meals', 'AC', 'Laundry', 'CCTV', 'Power Backup'], verified: true },
  { title: 'Rau Green Valley 2BHK Flat', area: 'Rau', type: 'Flat', bhk: '2 BHK', rent: 12000, deposit: 20000, maint: 700, elec: false, furn: 'Semi', gender: 'Any', amenities: ['Parking', 'Power Backup', 'CCTV', 'Gym'], verified: true },
  { title: 'Rau Silicon City 1BHK Studio', area: 'Rau', type: 'Flat', bhk: '1 BHK', rent: 7200, deposit: 12000, maint: 400, elec: false, furn: 'Semi', gender: 'Any', amenities: ['Parking', 'Water Purifier', 'CCTV'], verified: false },
  { title: 'Super Corridor Infosys-Link 2BHK', area: 'Super Corridor', type: 'Flat', bhk: '2 BHK', rent: 15500, deposit: 28000, maint: 1100, elec: false, furn: 'Furnished', gender: 'Any', amenities: ['WiFi', 'AC', 'Parking', 'Gym', 'Power Backup', 'CCTV'], verified: true },
  { title: 'Super Corridor TCS Techies PG', area: 'Super Corridor', type: 'PG', bhk: '1 Bed', rent: 7800, deposit: 7500, maint: 0, elec: true, furn: 'Furnished', gender: 'Any', amenities: ['WiFi', 'Meals', 'AC', 'Laundry', 'Power Backup', 'CCTV', 'Attached Bathroom'], verified: true },
  { title: 'Super Corridor New 1BHK Apartment', area: 'Super Corridor', type: 'Flat', bhk: '1 BHK', rent: 9200, deposit: 16000, maint: 600, elec: false, furn: 'Semi', gender: 'Any', amenities: ['Parking', 'Power Backup', 'CCTV', 'Attached Bathroom'], verified: true },
  { title: 'Super Corridor Independent Row House', area: 'Super Corridor', type: 'House', bhk: '2 BHK', rent: 14800, deposit: 25000, maint: 300, elec: false, furn: 'Unfurnished', gender: 'Any', amenities: ['Parking', 'Water Purifier', 'Attached Bathroom'], verified: false },
];

function getLocality(area) {
  return INDORE_LOCALITIES.find((l) => l.area === area) || INDORE_LOCALITIES[0];
}

async function seedDatabase({ clearExisting = true, silent = false } = {}) {
  const log = (...args) => {
    if (!silent) console.log(...args);
  };

  if (clearExisting) {
    await Promise.all([
      VisitRequest.deleteMany({}),
      Review.deleteMany({}),
      Listing.deleteMany({}),
      User.deleteMany({}),
    ]);
    log('Cleared existing RentIndore collections.');
  } else {
    const existingCount = await Listing.countDocuments();
    if (existingCount > 0) {
      log(`Database already has ${existingCount} listings. Skipping auto-seed.`);
      return { seeded: false, listingsCount: existingCount };
    }
  }

  // Create Admin, 3 Owners, 2 Seekers
  const admin = await User.create({
    name: 'Dr. Rajeev Sharma (Admin)',
    email: 'admin@rentindore.com',
    password: 'Admin@123',
    phone: '+91 98260 11000',
    role: 'admin',
  });

  const owners = await User.create([
    {
      name: 'Vikram Patidar',
      email: 'owner1@rentindore.com',
      password: 'Owner@123',
      phone: '+91 98262 45101',
      role: 'owner',
    },
    {
      name: 'Sunita Joshi',
      email: 'owner2@rentindore.com',
      password: 'Owner@123',
      phone: '+91 94250 78202',
      role: 'owner',
    },
    {
      name: 'Harshvardhan Tiwari',
      email: 'owner3@rentindore.com',
      password: 'Owner@123',
      phone: '+91 99811 63303',
      role: 'owner',
    },
  ]);

  const seekers = await User.create([
    {
      name: 'Aarav Verma (SGSITS IT)',
      email: 'student@rentindore.com',
      password: 'Student@123',
      phone: '+91 97550 22110',
      role: 'seeker',
      preferences: {
        budgetMin: 4000,
        budgetMax: 8500,
        preferredAreas: ['Park Road', 'Geeta Bhawan', 'Palasia', 'Navlakha'],
        propertyType: 'PG',
        furnishing: 'Furnished',
        gender: 'Male',
        amenities: ['WiFi', 'Meals', 'Water Purifier', 'Laundry'],
        workplace: {
          name: 'SGSITS Indore',
          lat: 22.7244,
          lng: 75.8719,
        },
      },
    },
    {
      name: 'Priya Deshmukh',
      email: 'seeker2@rentindore.com',
      password: 'Seeker@123',
      phone: '+91 96300 54889',
      role: 'seeker',
      preferences: {
        budgetMin: 8000,
        budgetMax: 16000,
        preferredAreas: ['Vijay Nagar', 'Scheme 54', 'AB Road'],
        propertyType: 'Flat',
        furnishing: 'Furnished',
        gender: 'Female',
        amenities: ['WiFi', 'AC', 'CCTV', 'Power Backup'],
        workplace: {
          name: 'Vijay Nagar IT Hub',
          lat: 22.7533,
          lng: 75.8937,
        },
      },
    },
  ]);

  // Create 50 realistic Indore listings
  const listingDocs = LISTING_TEMPLATES.map((tpl, idx) => {
    const loc = getLocality(tpl.area);
    // Small deterministic jitter so markers in the same locality spread cleanly on the map
    const latOffset = (((idx * 37) % 13) - 6) * 0.0008;
    const lngOffset = (((idx * 53) % 13) - 6) * 0.0008;

    const pool = UNSPLASH_IMAGES[tpl.type] || UNSPLASH_IMAGES.Flat;
    const img1 = pool[idx % pool.length];
    const img2 = pool[(idx + 1) % pool.length];
    const img3 = pool[(idx + 2) % pool.length];

    const owner = owners[idx % owners.length];

    return {
      owner: owner._id,
      title: tpl.title,
      description: `${tpl.title} is a well-maintained ${tpl.furn.toLowerCase()} ${tpl.type.toLowerCase()} located at ${loc.street}, ${tpl.area}, Indore. Ideal for ${
        tpl.gender === 'Any' ? 'students and working professionals' : `${tpl.gender.toLowerCase()} residents`
      } looking for transparent zero-brokerage rentals with quick connectivity to BRTS, markets, and major Indore hubs. ${
        tpl.elec ? 'Electricity charges are included in the monthly rent.' : 'Metered electricity billed directly as per MPEB reading.'
      }`,
      propertyType: tpl.type,
      bhk: tpl.bhk,
      rent: tpl.rent,
      deposit: tpl.deposit,
      maintenance: tpl.maint,
      electricityIncluded: tpl.elec,
      brokerage: 0,
      furnishing: tpl.furn,
      genderAllowed: tpl.gender,
      area: tpl.area,
      address: `${10 + idx}, ${loc.street}, ${tpl.area}, Indore, MP 452001`,
      location: {
        lat: Number((loc.lat + latOffset).toFixed(5)),
        lng: Number((loc.lng + lngOffset).toFixed(5)),
      },
      amenities: tpl.amenities,
      images: [img1, img2, img3],
      availableFrom: new Date(Date.now() + (idx % 7) * 86400000),
      verified: tpl.verified,
      views: 25 + ((idx * 17) % 180),
      rating: 0,
      reviewCount: 0,
    };
  });

  const listings = await Listing.insertMany(listingDocs);

  // Add favorites to seeker1
  seekers[0].favorites = [listings[0]._id, listings[3]._id, listings[5]._id];
  await seekers[0].save();

  // Sample Reviews
  const reviewSamples = [
    { listingIdx: 0, user: seekers[0]._id, rating: 5, comment: 'Just 3 minutes walk to SGSITS main gate. Clean rooms and homely food.' },
    { listingIdx: 0, user: seekers[1]._id, rating: 4, comment: 'Great location and fast WiFi for classes and coding.' },
    { listingIdx: 1, user: seekers[1]._id, rating: 5, comment: 'Very safe hostel with 24x7 CCTV and polite warden.' },
    { listingIdx: 3, user: seekers[0]._id, rating: 5, comment: 'Zero brokerage and transparent maintenance charges. Highly recommended.' },
    { listingIdx: 5, user: seekers[1]._id, rating: 5, comment: 'Bright living room, great ventilation, and Palasia market is nearby.' },
    { listingIdx: 14, user: seekers[1]._id, rating: 4, comment: 'Perfect for Vijay Nagar office commuters. Good food and AC.' },
    { listingIdx: 15, user: seekers[0]._id, rating: 5, comment: 'Premium society near Sayaji. Worth the rent for two roommates.' },
    { listingIdx: 28, user: seekers[0]._id, rating: 4, comment: 'Budget friendly and quiet study environment near Bhawarkuan.' },
    { listingIdx: 43, user: seekers[1]._id, rating: 5, comment: 'Very convenient for Rau and IIM campus.' },
    { listingIdx: 46, user: seekers[1]._id, rating: 5, comment: 'Close to Infosys & TCS Super Corridor campus, smooth commute.' },
  ];

  await Review.insertMany(
    reviewSamples.map((r) => ({
      listing: listings[r.listingIdx]._id,
      user: r.user,
      rating: r.rating,
      comment: r.comment,
    }))
  );

  // Update rating averages on reviewed listings
  const reviewedIndices = [...new Set(reviewSamples.map((r) => r.listingIdx))];
  for (const lIdx of reviewedIndices) {
    const lId = listings[lIdx]._id;
    const revs = await Review.find({ listing: lId });
    const avg = revs.reduce((sum, item) => sum + item.rating, 0) / revs.length;
    await Listing.findByIdAndUpdate(lId, {
      rating: Number(avg.toFixed(1)),
      reviewCount: revs.length,
    });
  }

  // Give remaining listings realistic baseline ratings from historical tenants or 0 if unreviewed?
  // Let's seed a few more ratings across popular listings so sort-by-rating looks rich.
  const extraReviewListings = [2, 6, 7, 9, 10, 16, 18, 22, 31, 37, 40];
  for (let i = 0; i < extraReviewListings.length; i++) {
    const lIdx = extraReviewListings[i];
    const reviewer = i % 2 === 0 ? seekers[0]._id : seekers[1]._id;
    const ratingVal = i % 3 === 0 ? 5 : 4;
    await Review.create({
      listing: listings[lIdx]._id,
      user: reviewer,
      rating: ratingVal,
      comment: 'Verified visit experience: accurate photos, responsive owner, and zero brokerage.',
    });
    await Listing.findByIdAndUpdate(listings[lIdx]._id, {
      rating: ratingVal,
      reviewCount: 1,
    });
  }

  // Sample Visit Requests
  await VisitRequest.insertMany([
    {
      listing: listings[0]._id,
      seeker: seekers[0]._id,
      owner: listings[0].owner,
      preferredDate: new Date(Date.now() + 2 * 86400000),
      message: 'Hi, I am a 4th year IT student at SGSITS. Would like to visit tomorrow at 5 PM.',
      status: 'accepted',
    },
    {
      listing: listings[3]._id,
      seeker: seekers[0]._id,
      owner: listings[3].owner,
      preferredDate: new Date(Date.now() + 3 * 86400000),
      message: 'Looking to shift from next week with a batchmate. Is parking available for two-wheeler?',
      status: 'pending',
    },
    {
      listing: listings[14]._id,
      seeker: seekers[1]._id,
      owner: listings[14].owner,
      preferredDate: new Date(Date.now() + 1 * 86400000),
      message: 'Working in Vijay Nagar. Interested in single occupancy room.',
      status: 'pending',
    },
    {
      listing: listings[15]._id,
      seeker: seekers[1]._id,
      owner: listings[15].owner,
      preferredDate: new Date(Date.now() - 1 * 86400000),
      message: 'Can I visit this Saturday afternoon?',
      status: 'rejected',
    },
  ]);

  log(`Seeded 1 admin (${admin.email}), ${owners.length} owners, ${seekers.length} seekers, and ${listings.length} Indore listings.`);
  return { seeded: true, listingsCount: listings.length };
}

module.exports = { seedDatabase, INDORE_LOCALITIES };
