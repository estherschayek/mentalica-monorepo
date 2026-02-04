/**
 * Flow Matching Service
 * 
 * Handles intelligent flow matching based on:
 * - Topic and SubTopic (includes matching)
 * - Age calculation from birthYear and age range matching
 * - Gender matching in audience
 */

const Flow = require('../../commonServer/models/flowModel');
const Age = require('../../commonServer/models/Age');

// Cache age ranges to avoid repeated DB queries
let ageRangesCache = null;
let ageRangesCacheTime = null;
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

async function getAgeRanges() {
  const now = Date.now();
  if (ageRangesCache && ageRangesCacheTime && (now - ageRangesCacheTime) < CACHE_TTL) {
    return ageRangesCache;
  }
  
  ageRangesCache = await Age.find({}).lean();
  ageRangesCacheTime = now;
  return ageRangesCache;
}

/**
 * Calculate age from birth year
 */
function calculateAge(birthYear) {
  if (!birthYear) return null;
  const year = parseInt(birthYear);
  if (isNaN(year)) return null;
  const currentYear = new Date().getFullYear();
  return currentYear - year;
}

/**
 * Find which age range a given age falls into
 * Age ranges can be in formats like:
 * - "18-25"
 * - "26-35"
 * - "Under 18"
 * - "Over 65"
 */
function findAgeRange(age, ageRanges) {
  if (!age || !Array.isArray(ageRanges) || ageRanges.length === 0) {
    return null;
  }

  // Sort age ranges for proper matching
  const sortedRanges = [...ageRanges].sort((a, b) => {
    const aRange = a.range || a;
    const bRange = b.range || b;
    
    // Extract numbers from range strings
    const aMin = extractMinAge(aRange);
    const bMin = extractMinAge(bRange);
    return aMin - bMin;
  });

  for (const ageRange of sortedRanges) {
    const rangeStr = ageRange.range || ageRange;
    
    // Handle "Under 18" or "Under18"
    if (rangeStr.toLowerCase().includes('under')) {
      const maxAge = extractMaxAge(rangeStr);
      if (age < maxAge) {
        return rangeStr;
      }
      continue;
    }
    
    // Handle "Over 65" or "Over65"
    if (rangeStr.toLowerCase().includes('over')) {
      const minAge = extractMinAge(rangeStr);
      if (age >= minAge) {
        return rangeStr;
      }
      continue;
    }
    
    // Handle standard ranges like "18-25"
    const minAge = extractMinAge(rangeStr);
    const maxAge = extractMaxAge(rangeStr);
    
    if (minAge !== null && maxAge !== null) {
      if (age >= minAge && age <= maxAge) {
        return rangeStr;
      }
    }
  }

  return null;
}

/**
 * Extract minimum age from range string
 */
function extractMinAge(rangeStr) {
  if (!rangeStr) return null;
  
  // Handle "Under X" or "Over X"
  const underMatch = rangeStr.match(/under\s*(\d+)/i);
  if (underMatch) return 0;
  
  const overMatch = rangeStr.match(/over\s*(\d+)/i);
  if (overMatch) return parseInt(overMatch[1]);
  
  // Handle "X-Y" format
  const rangeMatch = rangeStr.match(/(\d+)\s*-\s*(\d+)/);
  if (rangeMatch) {
    return parseInt(rangeMatch[1]);
  }
  
  // Try to extract first number
  const firstNum = rangeStr.match(/\d+/);
  return firstNum ? parseInt(firstNum[0]) : null;
}

/**
 * Extract maximum age from range string
 */
function extractMaxAge(rangeStr) {
  if (!rangeStr) return null;
  
  // Handle "Under X"
  const underMatch = rangeStr.match(/under\s*(\d+)/i);
  if (underMatch) return parseInt(underMatch[1]) - 1;
  
  // Handle "Over X" - no max
  if (rangeStr.toLowerCase().includes('over')) {
    return 999; // Very high number
  }
  
  // Handle "X-Y" format
  const rangeMatch = rangeStr.match(/(\d+)\s*-\s*(\d+)/);
  if (rangeMatch) {
    return parseInt(rangeMatch[2]);
  }
  
  // Try to extract second number
  const numbers = rangeStr.match(/\d+/g);
  if (numbers && numbers.length > 1) {
    return parseInt(numbers[1]);
  }
  
  return null;
}

/**
 * Find flows matching the given criteria
 * @param {Object} params - Search parameters
 * @param {string} params.topic - Main topic
 * @param {string} params.subTopic - Sub topic
 * @param {number} params.birthYear - Birth year (will be converted to age)
 * @param {string} params.gender - Gender
 * @returns {Promise<Array>} Array of matching flows
 */
async function findMatchingFlows({birthYear, gender }) {
  try {
    const query = {};
    
    // 1. Topic matching: includes or equals (case-insensitive)
    // if (topic) {
    //   query.topic = { $regex: topic, $options: 'i' };
    // }
    
    // 2. SubTopic matching: includes or equals (case-insensitive)
      // if (subTopic) {
      //   query.subTopic = { $regex: subTopic, $options: 'i' };
      // }
    
    // 3. Age and Gender matching in audience
    if (birthYear || gender) {
      const audienceConditions = [];
      
      // Calculate age from birthYear
      let ageRange = null;
      if (birthYear) {
        const age = calculateAge(birthYear);
        if (age !== null) {
          // Fetch all age ranges from database (with caching)
          const ageRanges = await getAgeRanges();
          ageRange = findAgeRange(age, ageRanges);
          console.log(`🔵 Calculated age: ${age} from birthYear: ${birthYear}, matched range: ${ageRange}`);
        }
      }
      
      // Add gender condition
      if (gender) {
        audienceConditions.push({ audience: { $regex: gender, $options: 'i' } });
      }
      
      // Add age range condition
      if (ageRange) {
        audienceConditions.push({ audience: { $regex: ageRange.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } });
      }
      
      // Combine audience conditions with $and
      if (audienceConditions.length > 0) {
        if (audienceConditions.length === 1) {
          query.audience = audienceConditions[0].audience;
        } else {
          query.$and = query.$and || [];
          query.$and.push(...audienceConditions);
        }
      }
    }
    
    console.log('🔍 Flow search query:', JSON.stringify(query, null, 2));
    
    const flows = await Flow.find(query)
      .sort({ updatedAt: -1 })
      .limit(50); // Limit results
    
    console.log(`✅ Found ${flows.length} matching flows`);
    
    return flows;
  } catch (error) {
    console.error('❌ Error finding matching flows:', error);
    throw error;
  }
}

/**
 * Find the best matching flow (most specific match)
 * Prioritizes:
 * 1. Exact topic + exact subTopic + exact age range + exact gender
 * 2. Exact topic + exact subTopic + age range + gender
 * 3. Topic includes + subTopic includes + age range + gender
 */
async function findBestMatchingFlow({ birthYear, gender }) {
  const flows = await findMatchingFlows({ birthYear, gender });
  
  if (flows.length === 0) {
    return null;
  }
  
  // Pre-fetch age ranges once (with caching)
  let ageRange = null;
  if (birthYear) {
    const age = calculateAge(birthYear);
    if (age !== null) {
      const ageRanges = await getAgeRanges();
      ageRange = findAgeRange(age, ageRanges);
    }
  }
  
  // Score flows by match quality
  const scoredFlows = flows.map(flow => {
    let score = 0;
    
    // // Exact topic match
    // if (flow.topic && topic && flow.topic.toLowerCase() === topic.toLowerCase()) {
    //   score += 10;
    // } else if (flow.topic && topic && flow.topic.toLowerCase().includes(topic.toLowerCase())) {
    //   score += 5;
    // }
    
    // // Exact subTopic match
    // if (flow.subTopic && subTopic && flow.subTopic.toLowerCase() === subTopic.toLowerCase()) {
    //   score += 10;
    // } else if (flow.subTopic && subTopic && flow.subTopic.toLowerCase().includes(subTopic.toLowerCase())) {
    //   score += 5;
    // }
    
    // Audience match (both gender and age)
    if (flow.audience) {
      if (gender && flow.audience.toLowerCase().includes(gender.toLowerCase())) {
        score += 5;
      }
      if (ageRange && flow.audience.includes(ageRange)) {
        score += 5;
      }
    }
    
    return { flow, score };
  });
  
  // Sort by score (highest first)
  scoredFlows.sort((a, b) => b.score - a.score);
  
  return scoredFlows[0].flow;
}

module.exports = {
  findMatchingFlows,
  findBestMatchingFlow,
  calculateAge,
  findAgeRange,
};

