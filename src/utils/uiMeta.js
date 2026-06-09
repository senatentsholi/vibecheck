import colors from '../constants/colors';

const foodIconMap = [
  ['burger', 'hamburger'],
  ['hamburger', 'hamburger'],
  ['apple', 'food-apple'],
  ['fork', 'silverware-fork-knife'],
  ['knife', 'silverware-fork-knife'],
  ['wine', 'glass-wine'],
  ['cocktail', 'glass-cocktail'],
  ['beer', 'beer'],
  ['cup', 'cup'],
];

export const categoryIconMap = {
  All: 'view-grid-outline',
  Music: 'music',
  Food: 'silverware-fork-knife',
  Drinks: 'glass-cocktail',
  Art: 'palette-outline',
  Sports: 'basketball',
  Campus: 'school-outline',
  Nightlife: 'glass-cocktail',
  Business: 'briefcase-outline',
};

export function getCategoryIcon(label) {
  return categoryIconMap[label] || 'star-outline';
}

export function getEventIcon(event = {}) {
  const text = [event.title, event.category, event.description, event.venue].join(' ').toLowerCase();

  for (const [needle, icon] of foodIconMap) {
    if (text.includes(needle)) return icon;
  }

  if (text.includes('wine')) return 'glass-wine';
  if (text.includes('cocktail')) return 'glass-cocktail';
  if (text.includes('beer')) return 'beer';
  if (text.includes('drink')) return 'cup';
  if (text.includes('food')) return 'silverware-fork-knife';
  return getCategoryIcon(event.category);
}

export function getTicketStatusMeta(status = '') {
  const normalized = String(status).toLowerCase();
  if (normalized === 'confirmed' || normalized === 'active') {
    return { icon: 'check-circle', color: colors.success, label: 'Confirmed' };
  }
  if (normalized === 'pending') {
    return { icon: 'clock-outline', color: colors.accent, label: 'Pending' };
  }
  if (normalized === 'failed' || normalized === 'cancelled' || normalized === 'canceled') {
    return { icon: 'close-circle', color: colors.danger, label: 'Failed' };
  }
  return { icon: 'ticket-confirmation', color: colors.secondary, label: 'Ticket' };
}

export function getAlertStatusMeta(status = '') {
  const normalized = String(status).toLowerCase();
  if (normalized === 'confirmed' || normalized === 'active') {
    return { icon: 'check-circle', color: colors.success };
  }
  if (normalized === 'pending') {
    return { icon: 'clock-outline', color: colors.accent };
  }
  if (normalized === 'failed' || normalized === 'cancelled' || normalized === 'canceled') {
    return { icon: 'close-circle', color: colors.danger };
  }
  return { icon: 'bell-outline', color: colors.secondary };
}
