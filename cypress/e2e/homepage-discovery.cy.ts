/**
 * End-to-end tests for homepage discovery flow
 * Tests the critical user journey: Homepage → Category → Work Detail → Contact Form
 */

describe('Homepage Discovery Flow', () => {
  beforeEach(() => {
    // Visit homepage
    cy.visit('/')
    
    // Wait for page to load
    cy.get('[data-testid="homepage"]').should('be.visible')
  })

  it('should display hero banner and allow navigation', () => {
    // Check hero banner is visible
    cy.get('[data-testid="hero-banner"]').should('be.visible')
    
    // Check banner has navigation controls
    cy.get('[data-testid="banner-nav-prev"]').should('be.visible')
    cy.get('[data-testid="banner-nav-next"]').should('be.visible')
    
    // Test banner navigation
    cy.get('[data-testid="banner-nav-next"]').click()
    cy.wait(500) // Wait for transition
    
    // Check that banner content changed
    cy.get('[data-testid="hero-banner"]').should('be.visible')
  })

  it('should display category sections with work previews', () => {
    // Check category sections are visible
    cy.get('[data-testid="category-section"]').should('have.length.at.least', 1)
    
    // Check each category section has work cards
    cy.get('[data-testid="category-section"]').each(($section) => {
      cy.wrap($section).within(() => {
        cy.get('[data-testid="work-card"]').should('have.length.at.least', 1)
        cy.get('[data-testid="category-more-button"]').should('be.visible')
      })
    })
  })

  it('should show sticky filter bar on scroll', () => {
    // Initially filter bar should not be sticky
    cy.get('[data-testid="sticky-filter-bar"]').should('not.have.class', 'fixed')
    
    // Scroll down
    cy.scrollTo(0, 800)
    
    // Filter bar should become sticky
    cy.get('[data-testid="sticky-filter-bar"]').should('have.class', 'fixed')
    
    // Filter bar should be visible and functional
    cy.get('[data-testid="filter-category"]').should('be.visible')
    cy.get('[data-testid="filter-country"]').should('be.visible')
  })

  it('should navigate to category page when "More" is clicked', () => {
    // Click on first category "More" button
    cy.get('[data-testid="category-more-button"]').first().click()
    
    // Should navigate to category page
    cy.url().should('include', '/categories/')
    
    // Category page should load
    cy.get('[data-testid="category-page"]').should('be.visible')
    cy.get('[data-testid="category-header"]').should('be.visible')
  })

  it('should open global contact form when FAB is clicked', () => {
    // Global contact FAB should be visible
    cy.get('[data-testid="global-contact-fab"]').should('be.visible')
    
    // Click FAB
    cy.get('[data-testid="global-contact-fab"]').click()
    
    // Contact form modal should open
    cy.get('[data-testid="contact-form-modal"]').should('be.visible')
    cy.get('[data-testid="contact-form"]').should('be.visible')
    
    // Form should have all required fields
    cy.get('input[name="name"]').should('be.visible')
    cy.get('input[name="email"]').should('be.visible')
    cy.get('textarea[name="message"]').should('be.visible')
  })

  it('should perform search and show results', () => {
    // Search bar should be visible
    cy.get('[data-testid="search-bar"]').should('be.visible')
    
    // Type in search bar
    cy.get('[data-testid="search-input"]').type('apartment')
    
    // Search suggestions should appear
    cy.get('[data-testid="search-suggestions"]').should('be.visible')
    
    // Click on a suggestion or press enter
    cy.get('[data-testid="search-input"]').type('{enter}')
    
    // Should navigate to search results or update content
    cy.url().should('include', 'search=apartment')
  })

  it('should apply filters and update content', () => {
    // Scroll to make filter bar sticky
    cy.scrollTo(0, 800)
    
    // Open category filter
    cy.get('[data-testid="filter-category"]').click()
    cy.get('[data-testid="filter-option-real-estate"]').click()
    
    // Apply filter
    cy.get('[data-testid="apply-filters"]').click()
    
    // URL should update with filter parameters
    cy.url().should('include', 'category=real-estate')
    
    // Content should update to show filtered results
    cy.waitForWorkCards()
    
    // Filter chips should show applied filters
    cy.get('[data-testid="filter-chip"]').should('contain', 'Real Estate')
  })

  it('should handle responsive design on mobile', () => {
    // Test mobile viewport
    cy.viewport('iphone-x')
    
    // Hero banner should be responsive
    cy.get('[data-testid="hero-banner"]').should('be.visible')
    
    // Category sections should stack vertically
    cy.get('[data-testid="category-section"]').should('be.visible')
    
    // Mobile navigation should be available
    cy.get('[data-testid="mobile-nav-toggle"]').should('be.visible')
    
    // Filter bar should be collapsible on mobile
    cy.get('[data-testid="mobile-filter-toggle"]').should('be.visible')
  })

  it('should handle loading states gracefully', () => {
    // Intercept API calls to simulate slow loading
    cy.intercept('GET', '/api/works*', { delay: 2000, fixture: 'works.json' }).as('getWorks')
    
    // Reload page
    cy.reload()
    
    // Should show loading skeletons
    cy.get('[data-testid="work-card-skeleton"]').should('be.visible')
    
    // Wait for API call to complete
    cy.wait('@getWorks')
    
    // Loading skeletons should be replaced with actual content
    cy.get('[data-testid="work-card-skeleton"]').should('not.exist')
    cy.waitForWorkCards()
  })

  it('should handle error states gracefully', () => {
    // Intercept API calls to simulate errors
    cy.intercept('GET', '/api/works*', { statusCode: 500 }).as('getWorksError')
    
    // Reload page
    cy.reload()
    
    // Wait for API call to fail
    cy.wait('@getWorksError')
    
    // Should show error message
    cy.get('[data-testid="error-message"]').should('be.visible')
    
    // Should have retry button
    cy.get('[data-testid="retry-button"]').should('be.visible')
    
    // Clicking retry should attempt to reload
    cy.intercept('GET', '/api/works*', { fixture: 'works.json' }).as('getWorksRetry')
    cy.get('[data-testid="retry-button"]').click()
    cy.wait('@getWorksRetry')
    
    // Content should load successfully
    cy.waitForWorkCards()
  })
})