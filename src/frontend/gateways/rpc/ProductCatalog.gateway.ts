// Copyright The OpenTelemetry Authors
// SPDX-License-Identifier: Apache-2.0

import { ListProductsResponse, Product, ProductCatalogServiceClient } from '../../protos/demo';
import { createInsecureClient, promisifyRpc } from './Rpc';

const { PRODUCT_CATALOG_SERVICE_ADDR = '' } = process.env;

const client = createInsecureClient(ProductCatalogServiceClient, PRODUCT_CATALOG_SERVICE_ADDR);

const ProductCatalogGateway = () => ({
  listProducts() {
    return promisifyRpc<ListProductsResponse>(callback => client.listProducts({}, callback));
  },
  getProduct(id: string) {
    return promisifyRpc<Product>(callback => client.getProduct({ id }, callback));
  },
});

export default ProductCatalogGateway();
