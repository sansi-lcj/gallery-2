/**
 * End-to-end tests for category page filtering and search
 * Tests the critical user journey: Category Page → Filtering → Search → Results
 */

describe('Category Filtering and Search', () => {
  beforeEach(() => {
    // Visit a category page
    cy.visit('/categories/real-estate')
    
    // Wait for page to load
    cy.get('[data-testid="category-page"]').should('be.visible')
  })

  it('should display category page with header and initial works', () => {
    // Check category header
    cy.get('[data-testid="category-header"]').should('be.visible')
    cy.get('[data-testid="category-title"]').should('contain', 'Real Estate')
    cy.get('[data-testid="category-description"]').should('be.visible')
    
    // Check breadcrumb navigation
    cy.get('[data-testid="breadcrumb"]').should('be.visible')
    cy.get('[data-testid="breadcrumb"]').should('contain', 'Categories')
    cy.get('[data-testid="breadcrumb"]').should('contain', 'Real Estate')
    
    // Check initial work grid
    cy.waitForWorkCards()
    cy.get('[data-testid="work-count"]').should('be.visible')
  })

  it('should display and use filter bar correctly', () => {
    // Filter bar should be visible
    cy.get('[data-testid="category-filter-bar"]').should('be.visible')
    
    // Category should be pre-selected
    cy.get('[data-testid="filter-category"]').should('contain', 'Real Estate')
    
    // Other filters should be available
    cy.get('[data-testid="filter-country"]').should('be.visible')
    cy.get('[data-testid="filter-area-range"]').should('be.visible')
    cy.get('[data-testid="filter-tags"]').should('be.visible')
    cy.get('[data-testid="filter-sort"]').should('be.visible')
  })

  it('should apply country filter and update results', () => {
    // Get initial work count
    cy.get('[data-testid="work-count"]').invoke('text').then((initialCount) => {
      // Apply country filter
      cy.get('[data-testid="filter-country"]').click()
      cy.get('[data-testid="country-option-us"]').click()
      
      // Apply filters
      cy.get('[data-testid="apply-filters"]').click()
      
      // URL should update
      cy.url().should('include', 'country=US')
      
      // Results should update
      cy.waitForWorkCards()
      
      // Filter chip should appear
      cy.get('[data-testid="filter-chip-country"]').should('contain', 'United States')
      
      // Work count might change
      cy.get('[data-testid="work-count"]').should('be.visible')
    })
  })

  it('should apply area range filter', () => {
    // Open area range filter
    cy.get('[data-testid="filter-area-range"]').click()
    
    // Set minimum area
    cy.get('[data-testid="area-min-input"]').clear().type('100')
    
    // Set maximum area
    cy.get('[data-testid="area-max-input"]').clear().type('500')
    
    // Apply filter
    cy.get('[data-testid="apply-area-filter"]').click()
    
    // URL should update
    cy.url().should('include', 'areaMin=100')
    cy.url().should('include', 'areaMax=500')
    
    // Filter chip should appear
    cy.get('[data-testid="filter-chip-area"]').should('contain', '100-500')
    
    // Results should update
    cy.waitForWorkCards()
  })

  it('should apply multiple filters and show filter chips', () => {
    // Apply country filter
    cy.get('[data-testid="filter-country"]').click()
    cy.get('[data-testid="country-option-us"]').click()
    
    // Apply tags filter
    cy.get('[data-testid="filter-tags"]').click()
    cy.get('[data-testid="tag-option-modern"]').click()
    cy.get('[data-testid="tag-option-luxury"]').click()
    
    // Apply filters
    cy.get('[data-testid="apply-filters"]').click()
    
    // Multiple filter chips should appear
    cy.get('[data-testid="filter-chip-country"]').should('be.visible')
    cy.get('[data-testid="filter-chip-tag-modern"]').should('be.visible')
    cy.get('[data-testid="filter-chip-tag-luxury"]').should('be.visible')
    
    // URL should contain all filters
    cy.url().should('include', 'country=US')
    cy.url().should('include', 'tags=modern,luxury')
    
    // Results should update
    cy.waitForWorkCards()
  })

  it('should remove individual filter chips', () => {
    // Apply multiple filters first
    cy.get('[data-testid="filter-country"]').click()
    cy.get('[data-testid="country-option-us"]').click()
    cy.get('[data-testid="filter-tags"]').click()
    cy.get('[data-testid="tag-option-modern"]').click()
    cy.get('[data-testid="apply-filters"]').click()
    
    // Wait for filters to be applied
    cy.get('[data-testid="filter-chip-country"]').should('be.visible')
    cy.get('[data-testid="filter-chip-tag-modern"]').should('be.visible')
    
    // Remove country filter chip
    cy.get('[data-testid="filter-chip-country"] [data-testid="remove-chip"]').click()
    
    // Country chip should be removed
    cy.get('[data-testid="filter-chip-country"]').should('not.exist')
    
    // Tag chip should remain
    cy.get('[data-testid="filter-chip-tag-modern"]').should('be.visible')
    
    // URL should update
    cy.url().should('not.include', 'country=US')
    cy.url().should('include', 'tags=modern')
    
    // Results should update
    cy.waitForWorkCards()
  })

  it('should clear all filters', () => {
    // Apply multiple filters
    cy.get('[data-testid="filter-country"]').click()
    cy.get('[data-testid="country-option-us"]').click()
    cy.get('[data-testid="filter-tags"]').click()
    cy.get('[data-testid="tag-option-modern"]').click()
    cy.get('[data-testid="apply-filters"]').click()
    
    // Wait for filters to be applied
    cy.get('[data-testid="filter-chip"]').should('have.length.at.least', 1)
    
    // Clear all filters
    cy.get('[data-testid="clear-all-filters"]').click()
    
    // All filter chips should be removed (except category)
    cy.get('[data-testid="filter-chip-country"]').should('not.exist')
    cy.get('[data-testid="filter-chip-tag-modern"]').should('not.exist')
    
    // Category chip should remain (since we're on category page)
    cy.get('[data-testid="filter-chip-category"]').should('be.visible')
    
    // URL should be clean
    cy.url().should('not.include', 'country=')
    cy.url().should('not.include', 'tags=')
    
    // Results should update
    cy.waitForWorkCards()
  })

  it('should change sort order and update results', () => {
    // Default sort should be visible
    cy.get('[data-testid="sort-selector"]').should('contain', 'Editor\'s Pick')
    
    // Change to newest sort
    cy.get('[data-testid="sort-selector"]').click()
    cy.get('[data-testid="sort-option-newest"]').click()
    
    // Sort selector should update
    cy.get('[data-testid="sort-selector"]').should('contain', 'Newest')
    
    // URL should update
    cy.url().should('include', 'sortBy=newest')
    
    // Results should reorder
    cy.waitForWorkCards()
    
    // Test other sort options
    cy.get('[data-testid="sort-selector"]').click()
    cy.get('[data-testid="sort-option-popular"]').click()
    cy.get('[data-testid="sort-selector"]').should('contain', 'Popular')
    cy.url().should('include', 'sortBy=popular')
  })

  it('should handle infinite scroll pagination', () => {
    // Get initial work count
    cy.get('[data-testid="work-card"]').its('length').then((initialCount) => {
      // Scroll to bottom
      cy.scrollTo('bottom')
      
      // Should show loading indicator
      cy.get('[data-testid="loading-more"]').should('be.visible')
      
      // Wait for more works to load
      cy.get('[data-testid="work-card"]', { timeout: 10000 })
        .should('have.length.greaterThan', initialCount)
      
      // Loading indicator should disappear
      cy.get('[data-testid="loading-more"]').should('not.exist')
    })
  })

  it('should show "no more results" when all works are loaded', () => {
    // Mock API to return limited results
    cy.intercept('GET', '/api/works*', {
      body: {
        success: true,
        data: [],
        pagination: { hasMore: false, total: 20 }
      }
    }).as('getWorksEnd')
    
    // Scroll to bottom multiple times
    cy.scrollTo('bottom')
    cy.wait('@getWorksEnd')
    
    // Should show "no more results" message
    cy.get('[data-testid="no-more-results"]').should('be.visible')
    cy.get('[data-testid="no-more-results"]').should('contain', 'no more results')
  })

  it('should show empty state when no works match filters', () => {
    // Apply very restrictive filters
    cy.get('[data-testid="filter-area-range"]').click()
    cy.get('[data-testid="area-min-input"]').clear().type('10000')
    cy.get('[data-testid="area-max-input"]').clear().type('20000')
    cy.get('[data-testid="apply-area-filter"]').click()
    
    // Mock API to return no results
    cy.intercept('GET', '/api/works*', {
      body: {
        success: true,
        data: [],
        pagination: { hasMore: false, total: 0 }
      }
    }).as('getNoWorks')
    
    cy.wait('@getNoWorks')
    
    // Should show empty state
    cy.get('[data-testid="empty-state"]').should('be.visible')
    cy.get('[data-testid="empty-state"]').should('contain', 'No works found')
    
    // Should have clear filters button
    cy.get('[data-testid="clear-filters-empty"]').should('be.visible')
    
    // Clicking clear filters should reset
    cy.get('[data-testid="clear-filters-empty"]').click()
    cy.waitForWorkCards()
  })

  it('should handle search within category', () => {
    // Use search bar
    cy.get('[data-testid="search-input"]').type('apartment')
    cy.get('[data-testid="search-input"]').type('{enter}')
    
    // URL should include search parameter
    cy.url().should('include', 'search=apartment')
    
    // Results should update
    cy.waitForWorkCards()
    
    // Search term should be highlighted or indicated
    cy.get('[data-testid="search-term"]').should('contain', 'apartment')
  })

  it('should maintain filters when navigating back', () => {
    // Apply filters
    cy.get('[data-testid="filter-country"]').click()
    cy.get('[data-testid="country-option-us"]').click()
    cy.get('[data-testid="apply-filters"]').click()
    
    // Wait for filters to apply
    cy.get('[data-testid="filter-chip-country"]').should('be.visible')
    
    // Click on a work to navigate away
    cy.get('[data-testid="work-card"]').first().click()
    cy.get('[data-testid="work-detail-page"]').should('be.visible')
    
    // Navigate back
    cy.go('back')
    
    // Filters should be maintained
    cy.get('[data-testid="filter-chip-country"]').should('be.visible')
    cy.url().should('include', 'country=US')
  })

  it('should be responsive on mobile devices', () => {
    // Test mobile viewport
    cy.viewport('iphone-x')
    
    // Category header should be responsive
    cy.get('[data-testid="category-header"]').should('be.visible')
    
    // Filter bar should be collapsible on mobile
    cy.get('[data-testid="mobile-filter-toggle"]').should('be.visible')
    cy.get('[data-testid="mobile-filter-toggle"]').click()
    
    // Filter panel should open
    cy.get('[data-testid="mobile-filter-panel"]').should('be.visible')
    
    // Work grid should be responsive
    cy.get('[data-testid="work-grid"]').should('be.visible')
    cy.waitForWorkCards()
    
    // Sort selector should be accessible
    cy.get('[data-testid="sort-selector"]').should('be.visible')
  })
})