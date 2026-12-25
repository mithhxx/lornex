const configuredApiBase = import.meta.env.VITE_API_BASE?.trim();

export const API_BASE = (
  configuredApiBase || 'https://lornex-1.onrender.com'
).replace(/\/+$/, '');
