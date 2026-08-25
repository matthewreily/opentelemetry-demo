// Copyright The OpenTelemetry Authors
// SPDX-License-Identifier: Apache-2.0

import { Money } from '../protos/demo';

export const NANOS_PER_UNIT = 1_000_000_000;

export const emptyMoney = (currencyCode = 'USD'): Money => ({ units: 0, nanos: 0, currencyCode });

export const moneyToNumber = ({ units, nanos }: Money) => Number(units) + Number(nanos) / NANOS_PER_UNIT;
