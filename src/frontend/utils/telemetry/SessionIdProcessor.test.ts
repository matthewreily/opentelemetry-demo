// Copyright The OpenTelemetry Authors
// SPDX-License-Identifier: Apache-2.0

import { expect } from '@jest/globals';
import { SessionIdProcessor } from './SessionIdProcessor';
import { AttributeNames } from '../enums/AttributeNames';
import SessionGateway from '../../gateways/Session.gateway';

describe('SessionIdProcessor', () => {
  it('sets the session id attribute when a span starts', () => {
    const setAttribute = jest.fn();
    const span = { setAttribute } as unknown as Parameters<SessionIdProcessor['onStart']>[0];
    const processor = new SessionIdProcessor();

    processor.onStart(span, {} as Parameters<SessionIdProcessor['onStart']>[1]);

    expect(setAttribute).toHaveBeenCalledWith(
      AttributeNames.SESSION_ID,
      SessionGateway.getSession().userId
    );
  });

  it('resolves forceFlush and shutdown', async () => {
    const processor = new SessionIdProcessor();

    await expect(processor.forceFlush()).resolves.toBeUndefined();
    await expect(processor.shutdown()).resolves.toBeUndefined();
  });

  it('does nothing when a span ends', () => {
    const processor = new SessionIdProcessor();

    expect(() => processor.onEnd({} as Parameters<SessionIdProcessor['onEnd']>[0])).not.toThrow();
  });
});
