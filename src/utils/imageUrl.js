import { API_BASE } from '../config';

export function resolveImageUrl(imagePath) {
  if (typeof imagePath !== 'string' || !imagePath) return '';
  if (/^(?:https?:|data:|blob:|\/\/)/i.test(imagePath)) return imagePath;
  const cleanPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  return `${API_BASE}${cleanPath}`;
}
