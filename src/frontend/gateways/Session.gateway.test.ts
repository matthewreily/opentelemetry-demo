// Copyright The OpenTelemetry Authors
// SPDX-License-Identifier: Apache-2.0

import { expect } from '@jest/globals';

describe('SessionGateway', () => {
  let SessionGateway: typeof import('./Session.gateway').default;

  beforeEach(() => {
    jest.resetModules();
    localStorage.clear();
    SessionGateway = require('./Session.gateway').default;
  });

  it('seeds localStorage with a default USD session when empty', () => {
    const session = SessionGateway.getSession();

    expect(session.currencyCode).toBe('USD');
    expect(session.userId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
    );
    expect(JSON.parse(localStorage.getItem('session') as string)).toEqual(session);
  });

  it('returns the stored session when one is present', () => {
    const storedSession = {
      userId: 'existing-user',
      currencyCode: 'EUR',
    };
    localStorage.setItem('session', JSON.stringify(storedSession));

    expect(SessionGateway.getSession()).toEqual(storedSession);
  });

  it('merges a session value without dropping other values', () => {
    const storedSession = {
      userId: 'existing-user',
      currencyCode: 'EUR',
    };
    localStorage.setItem('session', JSON.stringify(storedSession));

    SessionGateway.setSessionValue('currencyCode', 'JPY');

    expect(JSON.parse(localStorage.getItem('session') as string)).toEqual({
      userId: 'existing-user',
      currencyCode: 'JPY',
    });
  });
});
