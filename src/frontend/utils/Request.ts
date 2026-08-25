// Copyright The OpenTelemetry Authors
// SPDX-License-Identifier: Apache-2.0

interface IRequestParams {
  url: string;
  body?: object;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  queryParams?: Record<string, any>;
  headers?: Record<string, string>;
}

const request = async <T>({
  url = '',
  method = 'GET',
  body,
  queryParams = {},
  headers = {
    'content-type': 'application/json',
  },
}: IRequestParams): Promise<T> => {
  const response = await fetch(`${url}?${new URLSearchParams(queryParams).toString()}`, {
    method,
    body: body ? JSON.stringify(body) : undefined,
    headers,
  });

  const responseText = await response.text();

  if (!response.ok) {
    const responseDetails = responseText ? `: ${responseText}` : '';
    throw new Error(`${method} ${url} failed with ${response.status}${responseDetails}`);
  }

  if (!responseText) return undefined as unknown as T;

  try {
    return JSON.parse(responseText);
  } catch (error) {
    const parseError = error instanceof Error ? error.message : String(error);
    throw new Error(`${method} ${url} returned invalid JSON: ${parseError}`);
  }
};

export default request;
