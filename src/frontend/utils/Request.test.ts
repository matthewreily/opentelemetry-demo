// Copyright The OpenTelemetry Authors
// SPDX-License-Identifier: Apache-2.0

import { expect } from '@jest/globals';
import request from './Request';

describe('request', () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    Object.defineProperty(global, 'fetch', {
      configurable: true,
      value: fetchMock,
      writable: true,
    });
  });

  it('serializes query parameters and uses GET without a body by default', async () => {
    fetchMock.mockResolvedValue({ text: jest.fn().mockResolvedValue('{"ok":true}') });

    await request({
      url: '/api/items',
      queryParams: { search: 'red shoes', page: 2 },
    });

    expect(fetchMock).toHaveBeenCalledWith('/api/items?search=red+shoes&page=2', {
      method: 'GET',
      body: undefined,
      headers: { 'content-type': 'application/json' },
    });
  });

  it('stringifies a POST body', async () => {
    fetchMock.mockResolvedValue({ text: jest.fn().mockResolvedValue('{}') });

    await request({
      url: '/api/items',
      method: 'POST',
      body: { name: 'boots' },
    });

    expect(fetchMock).toHaveBeenCalledWith('/api/items?', {
      method: 'POST',
      body: '{"name":"boots"}',
      headers: { 'content-type': 'application/json' },
    });
  });

  it('uses a custom header when provided', async () => {
    fetchMock.mockResolvedValue({ text: jest.fn().mockResolvedValue('{}') });

    await request({
      url: '/api/items',
      headers: { authorization: 'Bearer token' },
    });

    expect(fetchMock).toHaveBeenCalledWith('/api/items?', {
      method: 'GET',
      body: undefined,
      headers: { authorization: 'Bearer token' },
    });
  });

  it('parses a JSON response body', async () => {
    fetchMock.mockResolvedValue({ text: jest.fn().mockResolvedValue('{"id":"item-1"}') });

    await expect(request<{ id: string }>({ url: '/api/items' })).resolves.toEqual({
      id: 'item-1',
    });
  });

  it('returns undefined for an empty response body', async () => {
    fetchMock.mockResolvedValue({ text: jest.fn().mockResolvedValue('') });

    await expect(request({ url: '/api/items' })).resolves.toBeUndefined();
  });
});
