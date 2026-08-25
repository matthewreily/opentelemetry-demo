// Copyright The OpenTelemetry Authors
// SPDX-License-Identifier: Apache-2.0

import { Address, CartItem, GetQuoteResponse, ShippingServiceClient } from '../../protos/demo';
import { createInsecureClient, promisifyRpc } from './Rpc';

const { SHIPPING_SERVICE_ADDR = '' } = process.env;

const client = createInsecureClient(ShippingServiceClient, SHIPPING_SERVICE_ADDR);

const ShippingGateway = () => ({
  getShippingCost(itemList: CartItem[], address: Address) {
    return promisifyRpc<GetQuoteResponse>(callback => client.getQuote({ items: itemList, address: address }, callback));
  },
});

export default ShippingGateway();
