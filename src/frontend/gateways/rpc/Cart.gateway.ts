// Copyright The OpenTelemetry Authors
// SPDX-License-Identifier: Apache-2.0

import { Cart, CartItem, CartServiceClient, Empty } from '../../protos/demo';
import { createInsecureClient, promisifyRpc } from './Rpc';

const { CART_SERVICE_ADDR = '' } = process.env;

const client = createInsecureClient(CartServiceClient, CART_SERVICE_ADDR);

const CartGateway = () => ({
  getCart(userId: string) {
    return promisifyRpc<Cart>(callback => client.getCart({ userId }, callback));
  },
  addItem(userId: string, item: CartItem) {
    return promisifyRpc<Empty>(callback => client.addItem({ userId, item }, callback));
  },
  emptyCart(userId: string) {
    return promisifyRpc<Empty>(callback => client.emptyCart({ userId }, callback));
  },
});

export default CartGateway();
