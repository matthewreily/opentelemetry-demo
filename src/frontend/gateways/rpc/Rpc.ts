// Copyright The OpenTelemetry Authors
// SPDX-License-Identifier: Apache-2.0

import { ChannelCredentials, ServiceError } from '@grpc/grpc-js';

export const createInsecureClient = <T>(
  Client: new (address: string, credentials: ChannelCredentials) => T,
  address = ''
): T => new Client(address, ChannelCredentials.createInsecure());

export const promisifyRpc = <T>(
  executor: (callback: (error: ServiceError | null, response: T) => void) => void
): Promise<T> =>
  new Promise((resolve, reject) => executor((error, response) => (error ? reject(error) : resolve(response))));
