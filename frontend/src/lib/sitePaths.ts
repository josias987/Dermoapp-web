const basePath = import.meta.env.BASE_URL;

export function sitePath(path: string): string {
  if (/^(https?:|mailto:|tel:|data:|blob:)/i.test(path)) return path;
  if (path.startsWith('//')) return path;
  if (path.startsWith('#')) return path;
  const cleanBase = basePath.endsWith('/') ? basePath : `${basePath}/`;
  const baseWithoutTrailingSlash = cleanBase.replace(/\/$/, '');
  if (baseWithoutTrailingSlash && (path === baseWithoutTrailingSlash || path.startsWith(cleanBase))) return path;
  return `${cleanBase}${path.replace(/^\/+/, '')}`;
}

export function assetPath(path: string): string {
  return sitePath(path);
}

export function resolvePublicAsset(path: string): string {
  return /^https?:\/\//i.test(path) ? path : sitePath(path);
}
