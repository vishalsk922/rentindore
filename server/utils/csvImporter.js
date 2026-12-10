const fs = require('fs');
const path = require('path');
const User = require('../models/User');
const Listing = require('../models/Listing');

const DEFAULT_CSV_PATH = path.join(__dirname, '..', 'data', 'listings.csv');
const GEOCACHE_PATH = path.join(__dirname, '..', 'data', 'geocache.json');

const PG_HOSTEL_FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=900&q=80',
];

const LOCALITY_NORMALIZATION = {
  'vijaynagar': 'Vijay Nagar',
  'vijay nagar': 'Vijay Nagar',
  'scheme no 54': 'Scheme 54',
  'scheme 54': 'Scheme 54',
  'scheme 78, vijay nagar': 'Scheme 78, Vijay Nagar',
  'scheme no 78': 'Scheme 78, Vijay Nagar',
  'scheme no 114': 'Scheme 114',
  'scheme no 113': 'Scheme 113',
  'scheme 103': 'Scheme 103',
  'scheme no 94 sector eb': 'Scheme 94',
  'bhanwar kuwa': 'Bhawarkuan',
  'bhanwarkuan': 'Bhawarkuan',
  'bhawarkuan': 'Bhawarkuan',
  'bhawarkua main road': 'Bhawarkuan',
  'new palasia': 'Palasia',
  'palasia': 'Palasia',
  'old palasia': 'Old Palasia',
  'navlakha': 'Navlakha',
  'manorama ganj': 'Manorama Ganj',
  'snehlataganj': 'Snehlataganj',
  'snehnagar': 'Sneh Nagar',
  'chhawni': 'Chhawni',
  'sudama nagar': 'Sudama Nagar',
  'rajendra nagar': 'Rajendra Nagar',
  'geeta bhawan': 'Geeta Bhawan',
  'geeta nagar colony': 'Geeta Nagar',
  'sapna sangeeta': 'Sapna Sangeeta',
  'lig colony': 'LIG Colony',
  'hig colony': 'HIG Colony',
  'indra puri colony': 'Indrapuri Colony',
  'heerabagh colony': 'Heera Bagh Colony',
  'davv takshila parisar': 'DAVV Takshila',
  'bholaram ustad market': 'Bholaram Ustad Marg',
  'maharaja tukoji rao holker cloth market': 'MT Cloth Market',
  'indore (locality not specified)': 'Indore Central',
  'road (as displayed)': 'Indore Central',
  'mandir (as displayed)': 'Indore Central',
};

// Approximate coordinates for Indore localities if Nominatim is unavailable or ambiguous
const INDORE_APPROX_COORDS = {
  'Vijay Nagar': { lat: 22.7533, lng: 75.8937 },
  'Scheme 54': { lat: 22.7485, lng: 75.895 },
  'Scheme 78, Vijay Nagar': { lat: 22.7618, lng: 75.8946 },
  'Scheme 114': { lat: 22.7685, lng: 75.8992 },
  'Scheme 113': { lat: 22.7581, lng: 75.9012 },
  'Scheme 103': { lat: 22.6815, lng: 75.8452 },
  'Scheme 94': { lat: 22.7332, lng: 75.9081 },
  'Bhawarkuan': { lat: 22.6908, lng: 75.8644 },
  'Palasia': { lat: 22.7245, lng: 75.8839 },
  'Old Palasia': { lat: 22.7285, lng: 75.886 },
  'Navlakha': { lat: 22.7072, lng: 75.8778 },
  'Manorama Ganj': { lat: 22.7223, lng: 75.8856 },
  'Snehlataganj': { lat: 22.7248, lng: 75.8682 },
  'Chhawni': { lat: 22.7076, lng: 75.8703 },
  'Sudama Nagar': { lat: 22.6926, lng: 75.8342 },
  'Bholaram Ustad Marg': { lat: 22.6894, lng: 75.8669 },
  'Vishnu Puri Colony': { lat: 22.6869, lng: 75.8628 },
  'Indrapuri Colony': { lat: 22.6879, lng: 75.8691 },
  'HIG Colony': { lat: 22.7376, lng: 75.8886 },
  'LIG Colony': { lat: 22.7351, lng: 75.8898 },
  'Mahalaxmi Nagar': { lat: 22.7582, lng: 75.9102 },
  'Sukhliya': { lat: 22.7564, lng: 75.8748 },
  'Bhagyashree Colony': { lat: 22.7538, lng: 75.8995 },
  'Transport Nagar': { lat: 22.6968, lng: 75.8665 },
  'Tilak Nagar': { lat: 22.7199, lng: 75.8959 },
  'Malwa Mill': { lat: 22.7294, lng: 75.8758 },
  'Indore Central': { lat: 22.7196, lng: 75.8577 },
};

const AMENITY_SYNONYMS = {
  wifi: 'WiFi',
  'wi-fi': 'WiFi',
  internet: 'WiFi',
  meal: 'Meals',
  meals: 'Meals',
  food: 'Meals',
  mess: 'Meals',
  tiffin: 'Meals',
  ac: 'AC',
  'air conditioning': 'AC',
  parking: 'Parking',
  'two wheeler parking': 'Parking',
  laundry: 'Laundry',
  'washing machine': 'Laundry',
  'power backup': 'Power Backup',
  inverter: 'Power Backup',
  cctv: 'CCTV',
  security: 'CCTV',
  gym: 'Gym',
  fitness: 'Gym',
  'attached bathroom': 'Attached Bathroom',
  'attached washroom': 'Attached Bathroom',
  'water purifier': 'Water Purifier',
  ro: 'Water Purifier',
  'ro water': 'Water Purifier',
};

function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  if (text.charCodeAt(0) === 0xfeff) {
    text = text.slice(1);
  }

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field);
        field = '';
      } else if (ch === '\r' && next === '\n') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
        i++;
      } else if (ch === '\n' || ch === '\r') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function normalizeLocality(rawLocality) {
  const cleaned = (rawLocality || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return 'Indore Central';
  const key = cleaned.toLowerCase();
  if (LOCALITY_NORMALIZATION[key]) return LOCALITY_NORMALIZATION[key];
  return cleaned;
}

function normalizePropertyType(rawType) {
  const t = (rawType || '').trim().toLowerCase();
  if (t === 'hostel') return 'Hostel';
  if (t === 'pg' || t === 'co-living' || t === 'coliving') return 'PG';
  if (t === 'room') return 'Room';
  if (t === 'flat' || t === 'apartment') return 'Flat';
  if (t === 'house' || t === 'villa') return 'House';
  return 'PG';
}

function parseRent(rawRent) {
  const text = (rawRent || '').trim();
  if (!text) return { rent: null, rentRangeText: '' };

  // Handle "5k", "5.5k", "4000-6000", "₹5,000 - ₹7,500"
  const tokens = text.match(/\d+(?:[.,]\d+)?\s*k?/gi) || [];
  const numbers = tokens
    .map((tok) => {
      const hasK = /k$/i.test(tok.trim());
      const num = parseFloat(tok.replace(/,/g, '').replace(/k$/i, ''));
      if (Number.isNaN(num)) return null;
      return Math.round(hasK ? num * 1000 : num);
    })
    .filter((n) => n !== null && n >= 500);

  if (numbers.length === 0) return { rent: null, rentRangeText: text };
  const lowest = Math.min(...numbers);
  const isRange = numbers.length > 1 || /-|to/i.test(text);
  return {
    rent: lowest,
    rentRangeText: isRange ? text : '',
  };
}

function parseSharingOptions(rawSharing) {
  if (!rawSharing) return { sharingOptions: [], bhk: 'Multi Sharing' };
  const withoutParens = rawSharing.replace(/\(.*?\)/g, '').trim();
  const options = withoutParens
    .split(/[\/,|]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const bhk =
    options.length > 0 ? options.slice(0, 2).join(' / ') : 'Multi Sharing';
  return { sharingOptions: options, bhk };
}

function normalizeAmenities(rawAmenities) {
  if (!rawAmenities) return [];
  const result = new Set();
  for (const part of rawAmenities.split(',')) {
    const key = part.trim().toLowerCase();
    if (AMENITY_SYNONYMS[key]) {
      result.add(AMENITY_SYNONYMS[key]);
    }
  }
  return Array.from(result);
}

function maskPhone(rawPhone) {
  const digits = (rawPhone || '').replace(/\D/g, '');
  if (!digits) return '';
  const local = digits.length > 10 ? digits.slice(-10) : digits;
  if (local.length < 6) return 'XXXXXX';
  return `${local.slice(0, 2)}${'X'.repeat(local.length - 4)}${local.slice(-2)}`;
}

function inferGenderAllowed(title, sharingText, address) {
  const combined = `${title} ${sharingText} ${address}`.toLowerCase();
  const hasFemale = /\b(girl|girls|ladies|women|woman|female|mahila)\b/.test(combined);
  const hasMale = /\b(boy|boys|gents|gent|men|male)\b/.test(combined);
  if (hasFemale && !hasMale) return 'Female';
  if (hasMale && !hasFemale) return 'Male';
  return 'Any';
}

function loadGeocache() {
  try {
    if (fs.existsSync(GEOCACHE_PATH)) {
      return JSON.parse(fs.readFileSync(GEOCACHE_PATH, 'utf8'));
    }
  } catch {
    // ignore corrupt cache
  }
  return {};
}

function saveGeocache(cache) {
  fs.mkdirSync(path.dirname(GEOCACHE_PATH), { recursive: true });
  fs.writeFileSync(GEOCACHE_PATH, JSON.stringify(cache, null, 2), 'utf8');
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function geocodeViaNominatim(query) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
    query
  )}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'RentIndore-Academic-Project/1.0 (SGSITS-Indore-IT-Major-Project)',
        Accept: 'application/json',
      },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) return null;
    const lat = parseFloat(data[0].lat);
    const lng = parseFloat(data[0].lon);
    // Sanity check inside Greater Indore bounding box
    if (lat >= 22.55 && lat <= 22.88 && lng >= 75.70 && lng <= 76.05) {
      return { lat: Number(lat.toFixed(5)), lng: Number(lng.toFixed(5)) };
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function resolveCoordinates({
  fullAddress,
  normalizedArea,
  rawLocality,
  geocache,
  allowLiveGeocode,
  stats,
  rowIndex,
}) {
  const hasFullAddress = Boolean(fullAddress && fullAddress.trim());
  const isUnknownLocality =
    !normalizedArea || normalizedArea === 'Indore Central';

  const query = hasFullAddress
    ? `${fullAddress.trim()}, Indore, Madhya Pradesh, India`
    : `${rawLocality || normalizedArea}, Indore, Madhya Pradesh, India`;

  let baseCoord = null;
  let approximateLocation = !hasFullAddress;

  if (!hasFullAddress && isUnknownLocality) {
    baseCoord = INDORE_APPROX_COORDS['Indore Central'];
    approximateLocation = true;
    stats.fallbackCoords++;
  } else if (geocache[query]) {
    baseCoord = geocache[query];
    if (baseCoord.source === 'fallback') approximateLocation = true;
    stats.geocacheHits++;
  } else if (allowLiveGeocode) {
    await sleep(1100); // Respect Nominatim 1 req/sec policy
    const live = await geocodeViaNominatim(query);
    if (live) {
      baseCoord = { ...live, source: 'nominatim' };
      geocache[query] = baseCoord;
      saveGeocache(geocache);
      stats.geocodedLive++;
    } else {
      const fb =
        INDORE_APPROX_COORDS[normalizedArea] || INDORE_APPROX_COORDS['Indore Central'];
      baseCoord = { ...fb, source: 'fallback' };
      geocache[query] = baseCoord;
      saveGeocache(geocache);
      approximateLocation = true;
      stats.fallbackCoords++;
    }
  } else {
    const fb =
      INDORE_APPROX_COORDS[normalizedArea] || INDORE_APPROX_COORDS['Indore Central'];
    baseCoord = { ...fb, source: 'fallback' };
    approximateLocation = true;
    stats.fallbackCoords++;
  }

  // Slight deterministic spread for locality-level coordinates so markers don't stack identically
  const latJitter = (((rowIndex * 31) % 9) - 4) * 0.00055;
  const lngJitter = (((rowIndex * 47) % 9) - 4) * 0.00055;

  return {
    location: {
      lat: Number((baseCoord.lat + latJitter).toFixed(5)),
      lng: Number((baseCoord.lng + lngJitter).toFixed(5)),
    },
    approximateLocation,
  };
}

function isUsageAllowed(status) {
  const s = (status || '').trim().toLowerCase();
  return (
    s.startsWith('reference only') ||
    s === 'allowed' ||
    s === 'public' ||
    s === 'open'
  );
}

async function importListingsFromCsv({
  csvPath = DEFAULT_CSV_PATH,
  allowLiveGeocode = true,
  silent = false,
} = {}) {
  const log = (...args) => {
    if (!silent) console.log(...args);
  };

  if (!fs.existsSync(csvPath)) {
    throw new Error(`CSV file not found at ${csvPath}`);
  }

  const raw = fs.readFileSync(csvPath, 'utf8');
  const parsed = parseCSV(raw).filter((r) => r.some((cell) => cell.trim() !== ''));
  if (parsed.length < 2) {
    return { imported: 0, skipped: 0, reasons: {} };
  }

  const headers = parsed[0].map((h) => h.trim());
  const rows = parsed.slice(1).map((vals) => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = (vals[idx] ?? '').trim();
    });
    return obj;
  });

  // Find or create a seeded owner account for imported listings
  let ownerAccount = await User.findOne({ email: 'owner1@rentindore.com' });
  if (!ownerAccount) {
    ownerAccount = await User.findOne({ role: 'owner' });
  }
  if (!ownerAccount) {
    ownerAccount = await User.create({
      name: 'Vikram Patidar',
      email: 'owner1@rentindore.com',
      password: 'Owner@123',
      phone: '+91 98262 45101',
      role: 'owner',
    });
  }

  // Preload existing title+area keys to prevent duplicate imports across runs
  const existingDocs = await Listing.find({}, 'title area').lean();
  const seenKeys = new Set(
    existingDocs.map(
      (d) => `${(d.title || '').trim().toLowerCase()}::${(d.area || '').trim().toLowerCase()}`
    )
  );

  const geocache = loadGeocache();
  const stats = {
    totalRows: rows.length,
    imported: 0,
    skipped: 0,
    reasons: {
      nonIndore: 0,
      usageNotAllowed: 0,
      missingNameOrRent: 0,
      duplicate: 0,
    },
    geocodedLive: 0,
    geocacheHits: 0,
    fallbackCoords: 0,
  };

  const toInsert = [];

  for (let idx = 0; idx < rows.length; idx++) {
    const row = rows[idx];

    if ((row.city || '').toLowerCase() !== 'indore') {
      stats.skipped++;
      stats.reasons.nonIndore++;
      continue;
    }

    if (!isUsageAllowed(row.data_usage_status)) {
      stats.skipped++;
      stats.reasons.usageNotAllowed++;
      continue;
    }

    const title = (row.property_name || '').replace(/\s+/g, ' ').trim();
    const { rent, rentRangeText } = parseRent(row.listed_monthly_rent_inr);

    if (!title || !rent) {
      stats.skipped++;
      stats.reasons.missingNameOrRent++;
      continue;
    }

    const area = normalizeLocality(row.locality_as_listed);
    const dedupeKey = `${title.toLowerCase()}::${area.toLowerCase()}`;
    if (seenKeys.has(dedupeKey)) {
      stats.skipped++;
      stats.reasons.duplicate++;
      continue;
    }
    seenKeys.add(dedupeKey);

    const propertyType = normalizePropertyType(row.property_type);
    const { sharingOptions, bhk } = parseSharingOptions(row.sharing_options_as_listed);
    const amenities = normalizeAmenities(row.amenities);
    const address = row.full_address
      ? row.full_address
      : `${area}, Indore, Madhya Pradesh`;

    // Strictly use default PG/Hostel fallback images (do NOT use photo_url_1 or image_url)
    const fallbackImg1 =
      PG_HOSTEL_FALLBACK_IMAGES[idx % PG_HOSTEL_FALLBACK_IMAGES.length];
    const fallbackImg2 =
      PG_HOSTEL_FALLBACK_IMAGES[(idx + 1) % PG_HOSTEL_FALLBACK_IMAGES.length];

    const sourceUrl =
      row.property_detail_url ||
      row.roomniva_listing_url ||
      row.source_page_url ||
      '';

    const genderAllowed = inferGenderAllowed(
      title,
      row.sharing_options_as_listed,
      address
    );

    const { location, approximateLocation } = await resolveCoordinates({
      fullAddress: row.full_address,
      normalizedArea: area,
      rawLocality: row.locality_as_listed,
      geocache,
      allowLiveGeocode,
      stats,
      rowIndex: idx,
    });

    const availability =
      row.availability || 'Confirm availability on source listing';

    toInsert.push({
      owner: ownerAccount._id,
      title,
      description: `${title} is a ${propertyType.toLowerCase()} listed in ${area}, Indore${
        sharingOptions.length
          ? ` offering ${sharingOptions.join(', ')} accommodation options`
          : ''
      }. Referenced from ${row.source_website || 'public directory'} for academic project demonstration.`,
      propertyType,
      bhk,
      rent,
      rentRangeText,
      sharingOptions,
      availability,
      deposit: rent,
      maintenance: 0,
      electricityIncluded: false,
      brokerage: 0,
      furnishing: ['PG', 'Hostel'].includes(propertyType) ? 'Furnished' : 'Semi',
      genderAllowed,
      area,
      address,
      location,
      approximateLocation,
      amenities,
      images: [fallbackImg1, fallbackImg2],
      verified: false, // Never inherit source_claimed_verified into verified
      source: {
        website: row.source_website || 'Public Source',
        url: sourceUrl,
        claimedVerified: row.source_claimed_verified || '',
      },
      sourceOwnerName: row.owner_name || '',
      sourceOwnerPhoneMasked: maskPhone(row.owner_phone),
      importedFromSource: true,
      views: 10 + (idx % 35),
      rating: 0,
      reviewCount: 0,
    });
  }

  if (toInsert.length > 0) {
    await Listing.insertMany(toInsert);
    stats.imported = toInsert.length;
  }

  log('CSV Import Summary:', stats);
  return stats;
}

module.exports = {
  importListingsFromCsv,
  normalizeLocality,
  normalizePropertyType,
  parseRent,
  maskPhone,
};
