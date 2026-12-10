export const INDORE_AREAS = [
  'Park Road',
  'Navlakha',
  'Vijay Nagar',
  'Palasia',
  'Bhawarkuan',
  'Rajendra Nagar',
  'Geeta Bhawan',
  'Sapna Sangeeta',
  'AB Road',
  'Old Palasia',
  'Scheme 54',
  'Scheme 78, Vijay Nagar',
  'Scheme 114',
  'Bhagyashree Colony',
  'Manorama Ganj',
  'Chhawni',
  'Shivampuri Colony',
  'Transport Nagar',
  'MR-10',
  'Rau',
  'Super Corridor',
  'LIG Colony',
  'Indore Central',
];

export const PROPERTY_TYPES = ['PG', 'Flat', 'Room', 'Hostel', 'House'];
export const BHK_OPTIONS = ['1 Bed', '2 Sharing', '3 Sharing', '1 RK', '1 BHK', '2 BHK', '3 BHK'];
export const FURNISHING_OPTIONS = ['Furnished', 'Semi', 'Unfurnished'];
export const GENDER_OPTIONS = ['Any', 'Male', 'Female'];

export const AMENITIES_LIST = [
  'WiFi',
  'Meals',
  'AC',
  'Parking',
  'Laundry',
  'Power Backup',
  'CCTV',
  'Gym',
  'Attached Bathroom',
  'Water Purifier',
];

export const WORKPLACE_PRESETS = [
  { name: 'SGSITS Indore', lat: 22.7244, lng: 75.8719, tag: 'College / Park Road' },
  { name: 'Vijay Nagar IT Hub', lat: 22.7533, lng: 75.8937, tag: 'IT & Corporate' },
  { name: 'Palasia Square', lat: 22.7245, lng: 75.8839, tag: 'Central Hub' },
  { name: 'Rajwada', lat: 22.7186, lng: 75.8548, tag: 'Old City' },
  { name: 'Super Corridor (TCS/Infosys)', lat: 22.7555, lng: 75.7985, tag: 'SEZ Tech Park' },
  { name: 'DAVV / Bhawarkuan', lat: 22.6908, lng: 75.8644, tag: 'Coaching & Campus' },
];

export const POPULAR_LOCALITIES = [
  {
    area: 'Park Road',
    subtitle: 'Walkable to SGSITS & LANCO',
    avgRent: '₹5,500 – ₹10,000',
    tag: 'Student Favorite',
    image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=700&q=80',
  },
  {
    area: 'Vijay Nagar',
    subtitle: 'IT Offices, Malls & Co-Living',
    avgRent: '₹8,500 – ₹24,000',
    tag: 'Tech & Corporate',
    image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=700&q=80',
  },
  {
    area: 'Palasia',
    subtitle: 'Central Indore & Cafe Street',
    avgRent: '₹7,500 – ₹21,000',
    tag: 'Prime Central',
    image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=700&q=80',
  },
  {
    area: 'Bhawarkuan',
    subtitle: 'Coaching Hub & Budget PGs',
    avgRent: '₹4,200 – ₹8,500',
    tag: 'Budget Friendly',
    image: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=700&q=80',
  },
  {
    area: 'Super Corridor',
    subtitle: 'Near TCS, Infosys & Airport',
    avgRent: '₹7,800 – ₹16,000',
    tag: 'Growing IT Belt',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=700&q=80',
  },
  {
    area: 'Geeta Bhawan',
    subtitle: 'Quiet Lanes & BRTS Access',
    avgRent: '₹5,800 – ₹13,000',
    tag: 'Well Connected',
    image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=700&q=80',
  },
];

export function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}
