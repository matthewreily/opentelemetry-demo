// Copyright The OpenTelemetry Authors
// SPDX-License-Identifier: Apache-2.0

import { AdResponse, AdServiceClient } from '../../protos/demo';
import { createInsecureClient, promisifyRpc } from './Rpc';

const { AD_SERVICE_ADDR = '' } = process.env;

const client = createInsecureClient(AdServiceClient, AD_SERVICE_ADDR);

const AdGateway = () => ({
  listAds(contextKeys: string[]) {
    return promisifyRpc<AdResponse>(callback => client.getAds({ contextKeys: contextKeys }, callback));
  },
});

export default AdGateway();
