/**
 * Deterministic, modest room image assignment for RentIndore listings.
 * Maps each listing to 3 local WebP paths under /images/rooms/ based on
 * propertyType, sharingOptions/bhk, furnishing, and a hash of listing._id.
 */

const ROOM_POOLS = {
  shared: Array.from({ length: 11 }, (_, i) => `/images/rooms/shared/${String(i + 1).padStart(2, '0')}.webp`),
  single: Array.from({ length: 8 }, (_, i) => `/images/rooms/single/${String(i + 1).padStart(2, '0')}.webp`),
  flat: Array.from({ length: 8 }, (_, i) => `/images/rooms/flat/${String(i + 1).padStart(2, '0')}.webp`),
  common: Array.from({ length: 8 }, (_, i) => `/images/rooms/common/${String(i + 1).padStart(2, '0')}.webp`),
};

function fnv1aHash(str) {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function pickFromPool(pool, seed, offset = 0) {
  return pool[(seed + offset) % pool.length];
}

function isSingleOnly(listing) {
  const bhk = (listing.bhk || '').toLowerCase();
  const title = (listing.title || '').toLowerCase();
  const sharing = Array.isArray(listing.sharingOptions)
    ? listing.sharingOptions.map((s) => s.toLowerCase())
    : [];

  if (sharing.length === 1 && sharing[0].includes('single')) return true;
  if (bhk === '1 bed' || bhk === '1 rk' || title.includes('single')) return true;
  return false;
}

function assignRoomImages(listing, fallbackSeedKey = '') {
  const seedKey = String(listing._id || fallbackSeedKey || `${listing.title || ''}-${listing.area || ''}`);
  const hash = fnv1aHash(seedKey);

  const type = listing.propertyType || 'PG';
  const furnishing = listing.furnishing || 'Furnished';

  let img1;
  let img2;
  let img3;

  if (type === 'Flat' || type === 'House') {
    // Unfurnished / Semi prefer simpler empty/modest flat photos first
    const flatStart = furnishing === 'Unfurnished' ? 3 : 0;
    img1 = pickFromPool(ROOM_POOLS.flat, hash + flatStart, 0);
    img2 = pickFromPool(ROOM_POOLS.single, hash, 2);
    // Mix between modest kitchen (flat/01, flat/02) and common area
    img3 =
      hash % 2 === 0
        ? pickFromPool(ROOM_POOLS.common, hash, 1)
        : pickFromPool(ROOM_POOLS.flat, hash, 5);
  } else if (type === 'Room') {
    img1 = pickFromPool(ROOM_POOLS.single, hash, 0);
    img2 = pickFromPool(ROOM_POOLS.single, hash, 3);
    img3 = pickFromPool(ROOM_POOLS.common, hash, 2);
  } else if (type === 'Hostel') {
    img1 = pickFromPool(ROOM_POOLS.shared, hash, 0);
    img2 =
      hash % 3 === 0
        ? pickFromPool(ROOM_POOLS.single, hash, 1)
        : pickFromPool(ROOM_POOLS.shared, hash, 4);
    img3 = pickFromPool(ROOM_POOLS.common, hash, 0);
  } else {
    // PG: blend single & shared depending on sharingOptions / bhk / hash
    if (isSingleOnly(listing)) {
      img1 = pickFromPool(ROOM_POOLS.single, hash, 0);
      img2 = pickFromPool(ROOM_POOLS.single, hash, 2);
      img3 = pickFromPool(ROOM_POOLS.common, hash, 1);
    } else if (hash % 3 === 0) {
      img1 = pickFromPool(ROOM_POOLS.single, hash, 0);
      img2 = pickFromPool(ROOM_POOLS.shared, hash, 2);
      img3 = pickFromPool(ROOM_POOLS.common, hash, 3);
    } else {
      img1 = pickFromPool(ROOM_POOLS.shared, hash, 0);
      img2 = pickFromPool(ROOM_POOLS.shared, hash, 5);
      img3 = pickFromPool(ROOM_POOLS.common, hash, 2);
    }
  }

  // Guarantee 3 distinct paths
  const chosen = [];
  for (const candidate of [img1, img2, img3]) {
    if (!chosen.includes(candidate)) chosen.push(candidate);
  }
  let extra = 1;
  while (chosen.length < 3) {
    const fallback = pickFromPool(ROOM_POOLS.common, hash, extra++);
    if (!chosen.includes(fallback)) chosen.push(fallback);
  }

  return chosen;
}

module.exports = {
  ROOM_POOLS,
  assignRoomImages,
};
