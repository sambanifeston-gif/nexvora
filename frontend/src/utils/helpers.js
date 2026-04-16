export const formatZAR = (amount) => {
  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    minimumFractionDigits: 2,
  }).format(amount || 0);
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-ZA', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
};

export const formatDateTime = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('en-ZA', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
};

// Cloudinary returns full URLs — use directly
// Local dev fallback for old filename-only entries
export const getImageUrl = (image) => {
  if (!image) return null;
  // Already a full URL (Cloudinary)
  if (image.startsWith('http')) return image;
  // Legacy local filename
  return `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/uploads/${image}`;
};