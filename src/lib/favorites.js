const FAVORITES_KEY = "coastal-haven-favorites";

function getStorageKey(userId) {
  return `${FAVORITES_KEY}:${userId || "guest"}`;
}

export function getFavoriteIds(userId) {
  try {
    const saved = localStorage.getItem(getStorageKey(userId));
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function toggleFavorite(userId, propertyId) {
  const favoriteIds = getFavoriteIds(userId);
  const id = String(propertyId);
  const nextIds = favoriteIds.includes(id)
    ? favoriteIds.filter((favoriteId) => favoriteId !== id)
    : [...favoriteIds, id];

  localStorage.setItem(getStorageKey(userId), JSON.stringify(nextIds));
  return nextIds;
}
