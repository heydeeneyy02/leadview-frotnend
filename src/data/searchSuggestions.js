export const BUSINESS_TYPE_SUGGESTIONS = [
  'Dental Clinics',
  'Dentists',
  'Orthodontists',
  'Dermatologists',
  'Gyms',
  'Fitness Centers',
  'Yoga Studios',
  'Pilates Studios',
  'Salons',
  'Beauty Parlours',
  'Spas',
  'Barbershops',
  'HVAC',
  'AC Repair',
  'Plumbers',
  'Electricians',
  'Roofing',
  'Pest Control',
  'Solar Companies',
  'Waterproofing Contractors',
  'Interior Designers',
  'Architects',
  'Real Estate Agents',
  'Builders',
  'Construction Companies',
  'Car Repair',
  'Auto Detailing',
  'Car Wash',
  'Driving Schools',
  'Restaurants',
  'Cafes',
  'Bakeries',
  'Catering',
  'Cloud Kitchens',
  'Hotels',
  'Resorts',
  'Travel Agencies',
  'Digital Marketing Agencies',
  'Web Designers',
  'Software Companies',
  'Chartered Accountants',
  'Tax Consultants',
  'Lawyers',
  'Photographers',
  'Wedding Planners',
  'Event Planners',
  'Coaching Centers',
  'Tuitions',
  'Preschools',
  'Daycare Centers',
  'Pharmacies',
  'Pet Clinics',
  'Veterinary Hospitals',
  'Diagnostic Labs',
  'Physiotherapy Clinics',
  'Eye Hospitals',
  'Optical Stores',
  'Jewellery Stores',
  'Boutiques',
  'Furniture Stores',
  'Modular Kitchens',
  'Packers and Movers',
  'Courier Services',
  'Printing Press',
  'Hardware Stores',
  'Tyre Shops',
  'Home Appliances Repair',
];

export const CITY_SUGGESTIONS = [
  'Chennai',
  'T. Nagar, Chennai',
  'Anna Nagar, Chennai',
  'Velachery, Chennai',
  'Adyar, Chennai',
  'Tambaram, Chennai',
  'Porur, Chennai',
  'OMR, Chennai',
  'Mylapore, Chennai',
  'Nungambakkam, Chennai',
  'Coimbatore',
  'RS Puram, Coimbatore',
  'Peelamedu, Coimbatore',
  'Gandhipuram, Coimbatore',
  'Madurai',
  'Trichy',
  'Salem',
  'Tirunelveli',
  'Erode',
  'Vellore',
  'Tiruppur',
  'Thoothukudi',
  'Thanjavur',
  'Hosur',
  'Chengalpattu',
  'Kanchipuram',
  'Pondicherry',
  'Bengaluru',
  'Indiranagar, Bengaluru',
  'Koramangala, Bengaluru',
  'Whitefield, Bengaluru',
  'HSR Layout, Bengaluru',
  'Hyderabad',
  'Kochi',
  'Thiruvananthapuram',
  'Mumbai',
  'Pune',
  'Delhi',
  'Noida',
  'Gurugram',
  'Kolkata',
  'Ahmedabad',
  'Jaipur',
  'Chandigarh',
  'Houston',
  'Katy',
  'Sugar Land',
  'Austin',
  'Dallas',
  'London',
  'Dubai',
];

/**
 * Deduplicate and rank candidates by startsWith first, then includes.
 */
export function rankSuggestions(candidates, query, limit = 8) {
  const q = String(query || '').trim().toLowerCase();
  const seen = new Set();
  const unique = [];

  for (const item of candidates) {
    const cleaned = String(item || '').trim();
    if (!cleaned || cleaned === 'All') continue;
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(cleaned);
    }
  }

  if (!q) return unique.slice(0, limit);

  const starts = [];
  const contains = [];

  for (const item of unique) {
    const lower = item.toLowerCase();
    if (lower.startsWith(q)) {
      starts.push(item);
    } else if (lower.includes(q)) {
      contains.push(item);
    }
  }

  return [...starts, ...contains].slice(0, limit);
}
