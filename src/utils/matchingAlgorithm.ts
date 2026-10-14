import { ItemReport, MatchFactorBreakdown, SmartMatch } from '../types';

/**
 * Frontend Deterministic Match Scoring Algorithm
 * Calculates similarity between a lost report and a found report using 4 weighted dimensions:
 * 1. Category Similarity (Weight: 35%)
 * 2. Location Proximity (Weight: 25%)
 * 3. Date Proximity (Weight: 20%)
 * 4. Text/Keyword/Brand Overlap (Weight: 20%)
 *
 * Total Score = Sum of weighted components (0 to 100).
 * Matches are suggestions to assist custody staff and students, not legal proof of ownership.
 */

export function calculateMatchScore(lost: ItemReport, found: ItemReport): {
  totalScore: number;
  factors: MatchFactorBreakdown;
} {
  const explanations: string[] = [];

  // 1. Category Similarity (Max 35 points)
  let categoryScore = 0;
  if (lost.category === found.category) {
    categoryScore = 35;
    explanations.push(`Exact category alignment: "${lost.category}" (+35 pts)`);
  } else {
    // Check if both relate to electronics or tools
    const isTech = (c: string) => c.includes('Electronics') || c.includes('Calculators') || c.includes('Audio');
    if (isTech(lost.category) && isTech(found.category)) {
      categoryScore = 20;
      explanations.push(`Compatible electronic taxonomy domain (+20 pts)`);
    } else {
      categoryScore = 0;
      explanations.push(`Category mismatch: "${lost.category}" vs "${found.category}" (0 pts)`);
    }
  }

  // 2. Location Proximity (Max 25 points)
  let locationScore = 0;
  if (lost.building === found.building) {
    locationScore = 25;
    explanations.push(`Same campus facility: ${lost.building} (+25 pts)`);
  } else {
    // Academic block cluster vs outdoors
    const academicBlock = (b: string) =>
      b.includes('Mechanical') || b.includes('ECE') || b.includes('Central Computing') || b.includes('Admin');
    if (academicBlock(lost.building) && academicBlock(found.building)) {
      locationScore = 15;
      explanations.push(`Adjacent academic quadrangle zone (+15 pts)`);
    } else {
      locationScore = 5;
      explanations.push(`Different campus sector (+5 pts)`);
    }
  }

  // 3. Date Proximity (Max 20 points)
  let dateScore = 0;
  const lostDate = new Date(lost.date).getTime();
  const foundDate = new Date(found.date).getTime();
  const diffDays = Math.abs(foundDate - lostDate) / (1000 * 60 * 60 * 24);

  if (diffDays <= 0.5) {
    dateScore = 20;
    explanations.push(`Same day or within 24 hours of incident (+20 pts)`);
  } else if (diffDays <= 2) {
    dateScore = 16;
    explanations.push(`Reported within 48 hours of loss (+16 pts)`);
  } else if (diffDays <= 5) {
    dateScore = 10;
    explanations.push(`Reported within 5 days (+10 pts)`);
  } else if (diffDays <= 14) {
    dateScore = 5;
    explanations.push(`Reported within 2 weeks (+5 pts)`);
  } else {
    dateScore = 0;
    explanations.push(`Greater than 2 weeks separation (0 pts)`);
  }

  // 4. Keyword & Brand Token Overlap (Max 20 points)
  let textScore = 0;
  const tokenize = (text: string) =>
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !['the', 'and', 'with', 'for', 'from', 'this', 'that', 'near', 'floor'].includes(w));

  const lostTokens = new Set([...tokenize(lost.title), ...tokenize(lost.description), ...(lost.brand ? tokenize(lost.brand) : [])]);
  const foundTokens = new Set([...tokenize(found.title), ...tokenize(found.description), ...(found.brand ? tokenize(found.brand) : [])]);

  let overlapCount = 0;
  lostTokens.forEach((token) => {
    if (foundTokens.has(token)) {
      overlapCount++;
    }
  });

  // Check specific brand match
  const brandMatch =
    lost.brand && found.brand && lost.brand.toLowerCase() === found.brand.toLowerCase();

  if (brandMatch) {
    textScore += 8;
    explanations.push(`Brand match: "${lost.brand}" (+8 pts)`);
  }

  const tokenRatio = lostTokens.size > 0 ? overlapCount / Math.min(lostTokens.size, foundTokens.size || 1) : 0;
  const lexicalPoints = Math.min(12, Math.round(tokenRatio * 15));
  textScore = Math.min(20, textScore + lexicalPoints);

  if (overlapCount > 0) {
    explanations.push(`${overlapCount} shared descriptive descriptor keywords (+${lexicalPoints} pts)`);
  } else if (!brandMatch) {
    explanations.push(`Low descriptive vocabulary correlation (0 pts)`);
  }

  // Calculate percentage factor conversions for UI progress bars (normalized to 0-100)
  const normCategory = Math.round((categoryScore / 35) * 100);
  const normLocation = Math.round((locationScore / 25) * 100);
  const normDate = Math.round((dateScore / 20) * 100);
  const normText = Math.round((textScore / 20) * 100);

  const totalScore = Math.min(100, Math.max(0, categoryScore + locationScore + dateScore + textScore));

  return {
    totalScore,
    factors: {
      categoryScore: normCategory,
      locationScore: normLocation,
      dateScore: normDate,
      textScore: normText,
      explanations,
    },
  };
}

/**
 * Finds all potential matches for a given item against a pool of candidate items
 */
export function findMatchesForItem(
  targetItem: ItemReport,
  candidateItems: ItemReport[],
  threshold = 50
): SmartMatch[] {
  const matches: SmartMatch[] = [];
  const oppositeType = targetItem.type === 'lost' ? 'found' : 'lost';

  candidateItems
    .filter((item) => item.type === oppositeType && item.id !== targetItem.id && item.status !== 'returned' && item.status !== 'cancelled')
    .forEach((candidate) => {
      const lostItem = targetItem.type === 'lost' ? targetItem : candidate;
      const foundItem = targetItem.type === 'found' ? targetItem : candidate;

      const { totalScore, factors } = calculateMatchScore(lostItem, foundItem);

      if (totalScore >= threshold) {
        matches.push({
          id: `SM-${lostItem.id}-${foundItem.id}`,
          lostItemId: lostItem.id,
          foundItemId: foundItem.id,
          totalScore,
          factors,
          status: 'active',
          createdAt: new Date().toISOString(),
        });
      }
    });

  return matches.sort((a, b) => b.totalScore - a.totalScore);
}
