export const money = (amount) => `M${Number(amount || 0).toFixed(0)}`;

export const formatDate = (value) => {
  const date = new Date(value);
  return date.toLocaleDateString('en-ZA', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
};

export const formatTime = (value) => {
  const date = new Date(value);
  return date.toLocaleTimeString('en-ZA', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const getMinPrice = (event = {}) => {
  if (!event.tiers?.length) return 0;
  return Math.min(...event.tiers.map((tier) => Number(tier.price || 0)));
};

export const eventScore = (event) => Number(event.views || 0) + Number(event.likes || 0) * 3 + (event.featured ? 250 : 0);
