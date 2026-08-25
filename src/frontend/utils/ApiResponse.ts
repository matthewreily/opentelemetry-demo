// Copyright The OpenTelemetry Authors
// SPDX-License-Identifier: Apache-2.0

import { NextApiResponse } from 'next';

export const methodNotAllowed = <T>(res: NextApiResponse<T>) => res.status(405).end();
