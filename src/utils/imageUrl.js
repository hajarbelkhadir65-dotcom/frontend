
export const toImageUrl = (baseURL, fileOrPath) => {
  if (!fileOrPath) return '';

  // Accept { path, url } objects or plain strings
  const path = typeof fileOrPath === 'string' ? fileOrPath : fileOrPath.path;
  const url = typeof fileOrPath === 'string' ? undefined : fileOrPath.url;

  const candidate = url || path;
  if (!candidate) return '';

  // If already a full URL
  if (typeof candidate === 'string' && candidate.startsWith('http')) {
    return candidate;
  }

  // Normalize slashes
  const clean = String(candidate).replace('\\', '/');

  // If backend already returned something like storage/... keep it
  if (clean.includes('/storage/')) {
    return `${baseURL.replace(/\/$/, '')}/${clean.replace(/^\//, '')}`.replace(/([^:]\/\/)+/g, '$1');
  }
  if (clean.startsWith('storage/')) {
    return `${baseURL}${clean}`;
  }

  const cleanPath = clean.startsWith('/') ? clean.slice(1) : clean;
  return `${baseURL}storage/${cleanPath}`;
};

