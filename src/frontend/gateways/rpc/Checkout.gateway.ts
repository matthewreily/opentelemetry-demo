// Copyright The OpenTelemetry Authors
// SPDX-License-Identifier: Apache-2.0

import { CheckoutServiceClient, PlaceOrderRequest, PlaceOrderResponse } from '../../protos/demo';
import { createInsecureClient, promisifyRpc } from './Rpc';

const { CHECKOUT_SERVICE_ADDR = '' } = process.env;

const client = createInsecureClient(CheckoutServiceClient, CHECKOUT_SERVICE_ADDR);

const CheckoutGateway = () => ({
  placeOrder(order: PlaceOrderRequest) {
    return promisifyRpc<PlaceOrderResponse>(callback => client.placeOrder(order, callback));
  },
});

export default CheckoutGateway();
