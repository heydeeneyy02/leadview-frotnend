import {
  Wind,
  Wrench,
  Zap,
  Home,
  Scissors,
  Stethoscope,
  Coffee,
  Layers,
} from 'lucide-react';

export const CATEGORY_ICONS = {
  HVAC: Wind,
  Plumbers: Wrench,
  Electricians: Zap,
  Roofing: Home,
  Salons: Scissors,
  'Dental Clinics': Stethoscope,
  Cafes: Coffee,
  All: Layers,
};

export function getCategoryIcon(category) {
  return CATEGORY_ICONS[category] || Layers;
}

export function CategoryBadgeIcon({ category, className = 'h-4 w-4' }) {
  const Icon = CATEGORY_ICONS[category] || Layers;
  return <Icon className={className} />;
}
