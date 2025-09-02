/// <reference types="cypress" />

// Custom commands for Gallery 2.0 testing

Cypress.Commands.add('dataCy', (value: string) => {
  return cy.get(`[data-cy=${value}]`)
})

Cypress.Commands.add('waitForWorkCards', () => {
  return cy.get('[data-testid="work-card"]', { timeout: 10000 }).should('have.length.at.least', 1)
})

Cypress.Commands.add('fillContactForm', (data: {
  name: string
  email: string
  company?: string
  message: string
}) => {
  cy.get('input[name="name"]').type(data.name)
  cy.get('input[name="email"]').type(data.email)
  if (data.company) {
    cy.get('input[name="company"]').type(data.company)
  }
  cy.get('textarea[name="message"]').type(data.message)
  cy.get('input[type="checkbox"][name="privacyPolicy"]').check()
})