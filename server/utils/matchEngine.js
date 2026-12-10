/**
 * RentIndore Smart Matching Engine (Content-Based Weighted Multi-Factor Scoring)
 * ============================================================================
 * Computes a personalized compatibility score in [0, 100] between a seeker's
 * preference vector P and each rental listing L.
 *
 * Weight Distribution (Total = 100 points):
 *   1. Budget Fit (30 pts):
 *      - Estimates true monthly outflow: rent + maintenance + electricityEstimate
 *        (₹800/month estimate if electricity is not included).
 *      - Full 30 pts if monthlyCost <= budgetMax (and >= budgetMin * 0.7).
 *      - If monthlyCost > budgetMax: decays linearly from 30 -> 0 as cost rises
 *        from budgetMax up to 1.25 * budgetMax (+25% over budget).
 *      - If monthlyCost < budgetMin: gentle penalty only if far below budgetMin.
 *
 *   2. Commute Distance (25 pts):
 *      - Computes Haversine great-circle distance d (km) between listing coordinates
 *        and seeker's workplace/college coordinates (default: SGSITS Indore).
 *      - Full 25 pts if d <= 1.0 km.
 *      - Linearly decays from 25 -> 0 between 1.0 km and 10.0 km.
 *      - Generates human-readable commute estimate:
 *        * <= 1.5 km -> "X min walk" at 5 km/h
 *        * >  1.5 km -> "X min drive" at ~22 km/h urban Indore speed
 *
 *   3. Amenities Overlap (20 pts):
 *      - Fraction of desired amenities present in listing.amenities:
 *        score = 20 * (|desired ∩ listing.amenities| / |desired|).
 *      - If seeker specifies no required amenities, awards full 20 pts.
 *
 *   4. Property Type & Furnishing (15 pts):
 *      - Property type match: 9 pts (full if 'Any' or exact match; 4.5 pts if PG<->Hostel/Room close match).
 *      - Furnishing match: 6 pts (full if 'Any' or exact match; 3 pts if Semi vs Furnished/Unfurnished).
 *
 *   5. Preferred Area & Gender Compatibility (10 pts + Hard Cap):
 *      - Preferred area match: 6 pts if listing.area is in preferredAreas (or none specified).
 *      - Gender compatibility: 4 pts if listing.genderAllowed === 'Any' or matches seeker gender.
 *      - CRITICAL CONSTRAINT: If gender is strictly incompatible (e.g. Male seeker
 *        on a Female-only listing), total match score is capped at 20/100.
 */

const DEFAULT_WORKPLACE = {
  name: 'SGSITS Indore',
  lat: 22.7244,
  lng: 75.8719,
};

const ELECTRICITY_ESTIMATE = 800; // Average monthly electricity estimate when not included

function toRadians(deg) {
  return (deg * Math.PI) / 180;
}

/**
 * Haversine great-circle distance in kilometers between two lat/lng points.
 */
function haversineDistanceKm(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth radius in km
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Format commute duration as walking (5 km/h) or driving (~22 km/h).
 */
function formatCommuteText(distanceKm, workplaceName = 'SGSITS') {
  if (distanceKm <= 1.8) {
    const walkMins = Math.max(1, Math.round((distanceKm / 5) * 60));
    return {
      mode: 'walk',
      minutes: walkMins,
      text: `${walkMins} min walk from ${workplaceName}`,
      shortText: `${walkMins} min walk`,
    };
  }
  const driveMins = Math.max(3, Math.round((distanceKm / 22) * 60));
  return {
    mode: 'drive',
    minutes: driveMins,
    text: `${driveMins} min drive from ${workplaceName}`,
    shortText: `${driveMins} min drive`,
  };
}

function estimateMonthlyCost(listing) {
  const rent = Number(listing.rent) || 0;
  const maintenance = Number(listing.maintenance) || 0;
  const elec = listing.electricityIncluded ? 0 : ELECTRICITY_ESTIMATE;
  return rent + maintenance + elec;
}

function computeBudgetScore(listing, preferences) {
  const maxScore = 30;
  const budgetMin = Number(preferences.budgetMin) || 0;
  const budgetMax = Number(preferences.budgetMax) || 15000;
  const monthlyCost = estimateMonthlyCost(listing);
  const rangeSuffix = listing.rentRangeText ? ` (listed ${listing.rentRangeText})` : '';

  let score = maxScore;
  let detail = 'Within your monthly budget';

  if (monthlyCost <= budgetMax) {
    // Full score within budget; mild note if substantially below budgetMin
    if (budgetMin > 0 && monthlyCost < budgetMin * 0.6) {
      score = maxScore - 3;
      detail = `Below minimum budget range${rangeSuffix}`;
    } else {
      score = maxScore;
      detail = `Est. ₹${monthlyCost.toLocaleString('en-IN')}/mo fits within ₹${budgetMax.toLocaleString('en-IN')} budget${rangeSuffix}`;
    }
  } else {
    const overLimit = budgetMax * 1.25;
    if (monthlyCost >= overLimit) {
      score = 0;
      detail = `Exceeds budget by >25% (est. ₹${monthlyCost.toLocaleString('en-IN')}/mo)${rangeSuffix}`;
    } else {
      const ratio = (monthlyCost - budgetMax) / (overLimit - budgetMax);
      score = Math.max(0, Math.round(maxScore * (1 - ratio)));
      const overPct = Math.round(((monthlyCost - budgetMax) / budgetMax) * 100);
      detail = `${overPct}% over target budget (est. ₹${monthlyCost.toLocaleString('en-IN')}/mo)${rangeSuffix}`;
    }
  }

  return {
    key: 'budget',
    label: 'Budget Fit',
    score,
    maxScore,
    percentage: Math.round((score / maxScore) * 100),
    monthlyCost,
    detail,
  };
}

function computeDistanceScore(listing, preferences) {
  const maxScore = 25;
  const wp =
    preferences.workplace &&
    typeof preferences.workplace.lat === 'number' &&
    typeof preferences.workplace.lng === 'number'
      ? preferences.workplace
      : DEFAULT_WORKPLACE;

  const wpName = wp.name || DEFAULT_WORKPLACE.name;
  const lat = listing.location?.lat ?? DEFAULT_WORKPLACE.lat;
  const lng = listing.location?.lng ?? DEFAULT_WORKPLACE.lng;

  const distanceKm = Number(haversineDistanceKm(lat, lng, wp.lat, wp.lng).toFixed(2));
  const commute = formatCommuteText(distanceKm, wpName);

  let score = 0;
  if (distanceKm <= 1) {
    score = maxScore;
  } else if (distanceKm >= 10) {
    score = 0;
  } else {
    score = Math.round(maxScore * (1 - (distanceKm - 1) / 9));
  }

  return {
    key: 'distance',
    label: 'Commute Distance',
    score,
    maxScore,
    percentage: Math.round((score / maxScore) * 100),
    distanceKm,
    commute,
    detail: `${distanceKm} km (${commute.text})`,
  };
}

function computeAmenitiesScore(listing, preferences) {
  const maxScore = 20;
  const desired = Array.isArray(preferences.amenities) ? preferences.amenities.filter(Boolean) : [];
  const available = Array.isArray(listing.amenities) ? listing.amenities : [];

  if (desired.length === 0) {
    return {
      key: 'amenities',
      label: 'Amenities Match',
      score: maxScore,
      maxScore,
      percentage: 100,
      matchedAmenities: available.slice(0, 3),
      missingAmenities: [],
      detail: 'No strict amenity filters set',
    };
  }

  const matched = desired.filter((item) => available.includes(item));
  const missing = desired.filter((item) => !available.includes(item));
  const score = Math.round((matched.length / desired.length) * maxScore);

  return {
    key: 'amenities',
    label: 'Amenities Match',
    score,
    maxScore,
    percentage: Math.round((score / maxScore) * 100),
    matchedAmenities: matched,
    missingAmenities: missing,
    detail:
      matched.length === desired.length
        ? `Has all ${matched.length} preferred amenities`
        : `Has ${matched.length}/${desired.length} preferred amenities`,
  };
}

function computeTypeAndFurnishingScore(listing, preferences) {
  const maxScore = 15;
  const prefType = preferences.propertyType || 'Any';
  const prefFurn = preferences.furnishing || 'Any';

  let typeScore = 9;
  if (prefType !== 'Any') {
    if (listing.propertyType === prefType) {
      typeScore = 9;
    } else if (
      (['PG', 'Hostel', 'Room'].includes(prefType) &&
        ['PG', 'Hostel', 'Room'].includes(listing.propertyType)) ||
      (['Flat', 'House'].includes(prefType) && ['Flat', 'House'].includes(listing.propertyType))
    ) {
      typeScore = 4;
    } else {
      typeScore = 0;
    }
  }

  let furnScore = 6;
  if (prefFurn !== 'Any') {
    if (listing.furnishing === prefFurn) {
      furnScore = 6;
    } else if (listing.furnishing === 'Semi' || prefFurn === 'Semi') {
      furnScore = 3;
    } else {
      furnScore = 0;
    }
  }

  const score = typeScore + furnScore;
  const sharingNote =
    Array.isArray(listing.sharingOptions) && listing.sharingOptions.length > 0
      ? ` · Sharing: ${listing.sharingOptions.slice(0, 3).join('/')}`
      : '';

  return {
    key: 'typeFurnishing',
    label: 'Type & Furnishing',
    score,
    maxScore,
    percentage: Math.round((score / maxScore) * 100),
    detail: `${listing.propertyType} • ${listing.furnishing}${sharingNote}`,
  };
}

function computeAreaAndGenderScore(listing, preferences) {
  const maxScore = 10;
  const preferredAreas = Array.isArray(preferences.preferredAreas)
    ? preferences.preferredAreas.filter(Boolean)
    : [];
  const prefGender = preferences.gender || 'Any';

  let areaScore = 6;
  if (preferredAreas.length > 0) {
    const matchedArea = preferredAreas.some(
      (a) => a.toLowerCase() === (listing.area || '').toLowerCase()
    );
    areaScore = matchedArea ? 6 : 1;
  }

  let genderMismatch = false;
  let genderScore = 4;
  if (
    prefGender !== 'Any' &&
    listing.genderAllowed &&
    listing.genderAllowed !== 'Any' &&
    listing.genderAllowed !== prefGender
  ) {
    genderMismatch = true;
    genderScore = 0;
  }

  const score = areaScore + genderScore;
  return {
    key: 'areaGender',
    label: 'Locality & Gender',
    score,
    maxScore,
    percentage: Math.round((score / maxScore) * 100),
    genderMismatch,
    detail: genderMismatch
      ? `Gender policy (${listing.genderAllowed} only) doesn't match`
      : `${listing.area} • ${listing.genderAllowed === 'Any' ? 'All genders welcome' : `${listing.genderAllowed} only`}`,
  };
}

/**
 * Compute full Smart Match score & breakdown for a single listing.
 */
function calculateMatchForListing(listing, preferences = {}) {
  const budget = computeBudgetScore(listing, preferences);
  const distance = computeDistanceScore(listing, preferences);
  const amenities = computeAmenitiesScore(listing, preferences);
  const typeFurnishing = computeTypeAndFurnishingScore(listing, preferences);
  const areaGender = computeAreaAndGenderScore(listing, preferences);

  let rawScore =
    budget.score +
    distance.score +
    amenities.score +
    typeFurnishing.score +
    areaGender.score;

  let cappedByGender = false;
  if (areaGender.genderMismatch && rawScore > 20) {
    rawScore = 20;
    cappedByGender = true;
  }

  const score = Math.min(100, Math.max(0, Math.round(rawScore)));

  // Build crisp, human-readable match reasons
  const reasons = [];
  if (cappedByGender) {
    reasons.push(`Restricted to ${listing.genderAllowed} residents`);
  } else {
    if (budget.percentage >= 85) {
      reasons.push('Within budget');
    } else if (budget.percentage >= 40) {
      reasons.push('Slightly above budget');
    }

    if (distance.distanceKm <= 2.5) {
      reasons.push(distance.commute.text);
    } else {
      reasons.push(`${distance.distanceKm} km away (${distance.commute.shortText})`);
    }

    if (amenities.matchedAmenities.length > 0) {
      reasons.push(`Has ${amenities.matchedAmenities.slice(0, 3).join(' & ')}`);
    }

    if (listing.verified) {
      reasons.push('Verified listing');
    }

    if (listing.brokerage === 0) {
      reasons.push('₹0 Brokerage');
    }
  }

  return {
    score,
    cappedByGender,
    distanceKm: distance.distanceKm,
    commuteText: distance.commute.text,
    commuteShort: distance.commute.shortText,
    estimatedMonthlyCost: budget.monthlyCost,
    reasons,
    breakdown: [
      {
        key: budget.key,
        label: budget.label,
        score: budget.score,
        maxScore: budget.maxScore,
        percentage: budget.percentage,
        detail: budget.detail,
      },
      {
        key: distance.key,
        label: distance.label,
        score: distance.score,
        maxScore: distance.maxScore,
        percentage: distance.percentage,
        detail: distance.detail,
      },
      {
        key: amenities.key,
        label: amenities.label,
        score: amenities.score,
        maxScore: amenities.maxScore,
        percentage: amenities.percentage,
        detail: amenities.detail,
      },
      {
        key: typeFurnishing.key,
        label: typeFurnishing.label,
        score: typeFurnishing.score,
        maxScore: typeFurnishing.maxScore,
        percentage: typeFurnishing.percentage,
        detail: typeFurnishing.detail,
      },
      {
        key: areaGender.key,
        label: areaGender.label,
        score: areaGender.score,
        maxScore: areaGender.maxScore,
        percentage: areaGender.percentage,
        detail: areaGender.detail,
      },
    ],
  };
}

/**
 * Score and rank an array of listings for given preferences.
 */
function rankListings(listings, preferences = {}) {
  return listings
    .map((listing) => {
      const match = calculateMatchForListing(listing, preferences);
      return {
        ...listing,
        match,
      };
    })
    .sort((a, b) => b.match.score - a.match.score);
}

module.exports = {
  DEFAULT_WORKPLACE,
  haversineDistanceKm,
  formatCommuteText,
  estimateMonthlyCost,
  calculateMatchForListing,
  rankListings,
};
