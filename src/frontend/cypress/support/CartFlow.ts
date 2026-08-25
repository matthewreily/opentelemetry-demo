// Copyright The OpenTelemetry Authors
// SPDX-License-Identifier: Apache-2.0

import { CypressFields, getElementByField } from '../../utils/Cypress';

export const interceptCartRequests = () => {
  cy.intercept('POST', '/api/cart*').as('addToCart');
  cy.intercept('GET', '/api/cart*').as('getCart');
};

export const addProductToCart = (position: 'first' | 'last') => {
  getElementByField(CypressFields.ProductCard)[position]().click();
  getElementByField(CypressFields.ProductAddToCart).click();

  cy.wait('@addToCart');
  cy.wait('@getCart', { timeout: 10000 });
  cy.wait(2000);

  cy.location('href').should('match', /\/cart$/);
};
