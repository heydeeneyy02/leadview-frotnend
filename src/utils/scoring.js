/**
 * Dynamic lead scoring utility.
 * Supports two scoring modes:
 * - "web_designer": Big bonus for businesses WITHOUT a website (hottest leads for web design).
 * - "agency_seo": Bonus for businesses WITH an existing website (ideal for SEO / CRO retainers).
 */

export const SCORING_MODES = {
  WEB_DESIGNER: 'web_designer',
  AGENCY_SEO: 'agency_seo',
};

export function calculateLeadScore(lead, mode = SCORING_MODES.WEB_DESIGNER) {
  let score = 0;

  // 1. Rating quality (0–28 pts)
  const rating = Number(lead.rating) || 0;
  if (rating >= 4.8) score += 28;
  else if (rating >= 4.5) score += 24;
  else if (rating >= 4.2) score += 19;
  else if (rating >= 3.8) score += 14;
  else score += 8;

  // 2. Review volume / social proof (0–26 pts)
  const reviews = Number(lead.reviews) || 0;
  if (reviews >= 200) score += 26;
  else if (reviews >= 140) score += 22;
  else if (reviews >= 90) score += 17;
  else if (reviews >= 50) score += 12;
  else score += 7;

  // 3. Contactability — phone & owner (0–10 pts)
  if (lead.phone) score += 6;
  if (lead.owner) score += 4;

  // 4. 24/7 operational urgency (0–8 pts)
  if (lead.is24x7) score += 8;

  // 5. Mode-specific website factor (0–28 pts)
  const hasWebsite = Boolean(lead.website);
  if (mode === SCORING_MODES.AGENCY_SEO) {
    score += hasWebsite ? 26 : 3;
  } else {
    // web_designer (default)
    score += hasWebsite ? 4 : 28;
  }

  return Math.max(0, Math.min(100, Math.round(score)));
}

export function getScoreTier(score) {
  if (score >= 85) {
    return {
      color: '#9E2049',
      trackColor: '#EAD0D9',
      label: 'Hot',
      isHot: true,
    };
  }
  if (score >= 75) {
    return {
      color: '#B94A6B',
      trackColor: '#ECD7DF',
      label: 'Warm',
      isHot: false,
    };
  }
  if (score >= 65) {
    return {
      color: '#C76584',
      trackColor: '#EFE0E5',
      label: 'Fair',
      isHot: false,
    };
  }
  return {
    color: '#9E8A91',
    trackColor: '#E8DFE3',
    label: 'Low',
    isHot: false,
  };
}
