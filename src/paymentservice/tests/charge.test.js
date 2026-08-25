// Copyright The OpenTelemetry Authors
// SPDX-License-Identifier: Apache-2.0

let mockBaggage;
const mockSpan = {
  setAttribute: jest.fn(),
  setAttributes: jest.fn(),
  end: jest.fn(),
};

jest.mock('../logger', () => ({
  info: jest.fn(),
}));

jest.mock('@opentelemetry/api', () => ({
  context: {
    active: jest.fn(() => ({})),
  },
  propagation: {
    getBaggage: jest.fn(() => mockBaggage),
  },
  trace: {
    getTracer: jest.fn(() => ({
      startSpan: jest.fn(() => mockSpan),
    })),
  },
  metrics: {
    getMeter: jest.fn(() => ({
      createCounter: jest.fn(() => ({
        add: jest.fn(),
      })),
    })),
  },
}));

const { charge } = require('../charge');

const requestFor = (creditCardNumber, expiration = currentExpiration()) => ({
  creditCard: {
    creditCardNumber,
    creditCardExpirationMonth: expiration.month,
    creditCardExpirationYear: expiration.year,
  },
  amount: {
    units: 10,
    nanos: 0,
    currencyCode: 'USD',
  },
});

const currentExpiration = () => {
  const now = new Date();
  return {
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  };
};

const previousExpiration = () => {
  const now = new Date();
  now.setMonth(now.getMonth() - 1);
  return {
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  };
};

describe('charge', () => {
  beforeEach(() => {
    mockBaggage = undefined;
    jest.clearAllMocks();
  });

  it('charges a valid VISA card and records its attributes', () => {
    const response = charge(requestFor('4111111111111111'));

    expect(response.transactionId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
    );
    expect(mockSpan.setAttributes).toHaveBeenCalledWith({
      'app.payment.card_type': 'visa',
      'app.payment.card_valid': true,
    });
    expect(mockSpan.setAttribute).toHaveBeenCalledWith('app.payment.charged', true);
  });

  it('charges a valid Mastercard', () => {
    const response = charge(requestFor('5555555555554444'));

    expect(response.transactionId).toEqual(expect.any(String));
    expect(mockSpan.setAttributes).toHaveBeenCalledWith({
      'app.payment.card_type': 'mastercard',
      'app.payment.card_valid': true,
    });
  });

  it('rejects an invalid card number', () => {
    expect(() => charge(requestFor('123'))).toThrow('Credit card info is invalid.');
  });

  it('rejects American Express cards with the supported-card message', () => {
    expect(() => charge(requestFor('378282246310005'))).toThrow(
      'Sorry, we cannot process amex credit cards. Only VISA or MasterCard is accepted.'
    );
  });

  it('rejects an expired card and includes its details in the error', () => {
    const expiration = previousExpiration();

    expect(() => charge(requestFor('4111111111111111', expiration))).toThrow(
      `The credit card (ending 1111) expired on ${expiration.month}/${expiration.year}.`
    );
  });

  it('accepts a card expiring in the current month', () => {
    expect(() => charge(requestFor('4111111111111111', currentExpiration()))).not.toThrow();
  });

  it('does not charge synthetic requests while returning a transaction id', () => {
    mockBaggage = {
      getEntry: jest.fn(() => ({ value: 'true' })),
    };

    const response = charge(requestFor('4111111111111111'));

    expect(response.transactionId).toEqual(expect.any(String));
    expect(mockSpan.setAttribute).toHaveBeenCalledWith('app.payment.charged', false);
  });
});
