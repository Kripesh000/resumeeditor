import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fetchWithAuth, getBackendData, API_BASE_URL } from '../api';

const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('api.ts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(Storage.prototype, 'getItem').mockReturnValue('test-token');
    vi.spyOn(Storage.prototype, 'removeItem');
    vi.spyOn(console, 'error').mockImplementation(() => {});

    // Mock window.location
    Object.defineProperty(window, 'location', {
      value: { href: '' },
      writable: true,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('fetchWithAuth', () => {
    it('appends token to headers and fetches full URL', async () => {
      mockFetch.mockResolvedValue({ status: 200 });
      await fetchWithAuth('/test');
      expect(mockFetch).toHaveBeenCalledWith(`${API_BASE_URL}/test`, {
        headers: { Authorization: 'Bearer test-token' }
      });
    });

    it('does not append token if not in localStorage', async () => {
      vi.spyOn(Storage.prototype, 'getItem').mockReturnValue(null);
      mockFetch.mockResolvedValue({ status: 200 });
      await fetchWithAuth('/test');
      expect(mockFetch).toHaveBeenCalledWith(`${API_BASE_URL}/test`, {
        headers: {}
      });
    });

    it('removes token and redirects on 401 response', async () => {
      mockFetch.mockResolvedValue({ status: 401 });
      await fetchWithAuth('/test');
      expect(localStorage.removeItem).toHaveBeenCalledWith('token');
      expect(window.location.href).toBe('/login');
    });

    it('returns the response transparently', async () => {
      const mockResult = { status: 200, data: 'ok' };
      mockFetch.mockResolvedValue(mockResult);
      const res = await fetchWithAuth('/test');
      expect(res).toBe(mockResult);
    });
  });

  describe('getBackendData', () => {
    it('returns json data on success', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ foo: 'bar' })
      });
      const data = await getBackendData();
      expect(data).toEqual({ foo: 'bar' });
    });

    it('throws and returns null on not ok response', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 500
      });
      const data = await getBackendData();
      expect(data).toBeNull();
      expect(console.error).toHaveBeenCalledWith(
        'Failed to fetch data from backend:',
        expect.any(Error)
      );
    });

    it('throws and returns null on network error', async () => {
      mockFetch.mockRejectedValue(new Error('Network Error'));
      const data = await getBackendData();
      expect(data).toBeNull();
      expect(console.error).toHaveBeenCalledWith(
        'Failed to fetch data from backend:',
        expect.any(Error)
      );
    });
  });
});
