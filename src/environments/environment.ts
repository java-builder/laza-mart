declare global {
  interface Window {
    __env?: {
      apiUrl?: string;
    };
  }
}

const DEFAULT_API_URL = 'http://localhost:8080/api/v1';

function resolveApiUrl(): string {
  if (typeof window !== 'undefined' && window.__env?.apiUrl) {
    return window.__env.apiUrl;
  }
  if (typeof process !== 'undefined' && process.env?.['API_URL']) {
    return process.env['API_URL'];
  }
  return DEFAULT_API_URL;
}

export const environment = {
  get apiUrl(): string {
    return resolveApiUrl();
  },
};
