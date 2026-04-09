import { describe, test, expect, jest, beforeEach, afterEach } from '@jest/globals';
import ApiService from '../../../src/framework/view/api-service.js';

const END_POINT = 'https://test.api.example.com';

describe('ApiService', () => {

  let originalFetch;
  beforeEach(() => { originalFetch = global.fetch; });
  afterEach(() => { global.fetch = originalFetch; });

  function mockFetch(status, data) {
    global.fetch = jest.fn(async () => ({
      ok: status >= 200 && status < 300,
      status,
      statusText: status === 200 ? 'OK' : 'Error',
      json: async () => data,
    }));
  }

  test('_load делает GET-запрос по правильному URL', async () => {
    mockFetch(200, []);
    const api = new ApiService(END_POINT);
    await api._load({ url: 'tasks' });
    expect(global.fetch).toHaveBeenCalledWith(
      `${END_POINT}/tasks`,
      expect.objectContaining({ method: 'GET' })
    );
  });

  test('_load делает POST-запрос с телом', async () => {
    const task = { title: 'Test', status: 'backlog' };
    mockFetch(200, task);
    const api = new ApiService(END_POINT);
    await api._load({
      url: 'tasks',
      method: 'POST',
      body: JSON.stringify(task),
      headers: new Headers({ 'Content-Type': 'application/json' }),
    });
    expect(global.fetch).toHaveBeenCalledWith(
      `${END_POINT}/tasks`,
      expect.objectContaining({ method: 'POST', body: JSON.stringify(task) })
    );
  });

  test('_load бросает ошибку при статусе 4xx/5xx', async () => {
    mockFetch(404, null);
    const api = new ApiService(END_POINT);
    await expect(api._load({ url: 'tasks/999' })).rejects.toThrow();
  });

  test('parseResponse парсит JSON из Response', async () => {
    const data = [{ id: '1', title: 'Test' }];
    const fakeResponse = { json: async () => data };
    const result = await ApiService.parseResponse(fakeResponse);
    expect(result).toEqual(data);
  });

  test('checkStatus не бросает ошибку для ok:true', () => {
    expect(() => ApiService.checkStatus({ ok: true })).not.toThrow();
  });

  test('checkStatus бросает ошибку для ok:false', () => {
    expect(() => ApiService.checkStatus({ ok: false, status: 500, statusText: 'Server Error' }))
      .toThrow('500');
  });
});
