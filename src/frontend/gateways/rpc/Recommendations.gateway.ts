// Copyright The OpenTelemetry Authors
// SPDX-License-Identifier: Apache-2.0

import { ListRecommendationsResponse, RecommendationServiceClient } from '../../protos/demo';
import { createInsecureClient, promisifyRpc } from './Rpc';

const { RECOMMENDATION_SERVICE_ADDR = '' } = process.env;

const client = createInsecureClient(RecommendationServiceClient, RECOMMENDATION_SERVICE_ADDR);

const RecommendationsGateway = () => ({
  listRecommendations(userId: string, productIds: string[]) {
    return promisifyRpc<ListRecommendationsResponse>(callback =>
      client.listRecommendations({ userId, productIds }, callback)
    );
  },
});

export default RecommendationsGateway();
