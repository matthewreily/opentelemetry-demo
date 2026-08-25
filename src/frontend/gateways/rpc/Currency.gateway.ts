// Copyright The OpenTelemetry Authors
// SPDX-License-Identifier: Apache-2.0

import { GetSupportedCurrenciesResponse, CurrencyServiceClient, Money } from '../../protos/demo';
import { createInsecureClient, promisifyRpc } from './Rpc';

const { CURRENCY_SERVICE_ADDR = '' } = process.env;

const client = createInsecureClient(CurrencyServiceClient, CURRENCY_SERVICE_ADDR);

const CurrencyGateway = () => ({
  convert(from: Money, toCode: string) {
    return promisifyRpc<Money>(callback => client.convert({ from, toCode }, callback));
  },
  getSupportedCurrencies() {
    return promisifyRpc<GetSupportedCurrenciesResponse>(callback => client.getSupportedCurrencies({}, callback));
  },
});

export default CurrencyGateway();
