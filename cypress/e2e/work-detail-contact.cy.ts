/**
 * End-to-end tests for work detail page and contact flow
 * Tests the critical user journey: Work Detail → Contact Form → Submission
 */

describe('Work Detail and Contact Flow', () => {
  beforeEach(() => {
    // Visit a work detail page
    cy.visit('/works/modern-apartment-downtown')
    
    // Wait for page to load
    cy.get('[data-testid="work-detail-page"]').should('be.visible')
  })

  it('should display work detail information correctly', () => {
    // Check work title and summary
    cy.get('[data-testid="work-title"]').should('be.visible').and('not.be.empty')
    cy.get('[data-testid="work-summary"]').should('be.visible').and('not.be.empty')
    
    // Check work metadata
    cy.get('[data-testid="work-metadata"]').should('be.visible')
    cy.get('[data-testid="work-area"]').should('be.visible')
    cy.get('[data-testid="work-location"]').should('be.visible')
    cy.get('[data-testid="work-category"]').should('be.visible')
    
    // Check author information
    cy.get('[data-testid="author-card"]').should('be.visible')
    cy.get('[data-testid="author-name"]').should('be.visible')
    cy.get('[data-testid="author-avatar"]').should('be.visible')
  })

  it('should display 3D player and media tabs', () => {
    // Check 3D player is visible
    cy.get('[data-testid="media-viewer"]').should('be.visible')
    cy.get('[data-testid="3d-player"]').should('be.visible')
    
    // Check media tabs
    cy.get('[data-testid="media-tab-3d"]').should('be.visible').and('have.class', 'active')
    cy.get('[data-testid="media-tab-images"]').should('be.visible')
    cy.get('[data-testid="media-tab-videos"]').should('be.visible')
    cy.get('[data-testid="media-tab-floorplan"]').should('be.visible')
    
    // Test tab switching
    cy.get('[data-testid="media-tab-images"]').click()
    cy.get('[data-testid="images-gallery"]').should('be.visible')
    cy.get('[data-testid="media-tab-images"]').should('have.class', 'active')
  })

  it('should handle work interactions (like, favorite, share)', () => {
    // Test like button
    cy.get('[data-testid="like-button"]').should('be.visible')
    cy.get('[data-testid="like-count"]').invoke('text').then((initialCount) => {
      cy.get('[data-testid="like-button"]').click()
      
      // Like count should increase
      cy.get('[data-testid="like-count"]').should('not.contain', initialCount)
      
      // Button should show liked state
      cy.get('[data-testid="like-button"]').should('have.class', 'liked')
    })
    
    // Test favorite button
    cy.get('[data-testid="favorite-button"]').should('be.visible').click()
    cy.get('[data-testid="favorite-button"]').should('have.class', 'favorited')
    
    // Test share button
    cy.get('[data-testid="share-button"]').should('be.visible').click()
    cy.get('[data-testid="share-menu"]').should('be.visible')
    
    // Test copy link
    cy.get('[data-testid="copy-link-button"]').click()
    cy.get('[data-testid="copy-success-message"]').should('be.visible')
  })

  it('should open directed contact form when "Contact Author" is clicked', () => {
    // Click contact author button
    cy.get('[data-testid="contact-author-button"]').should('be.visible').click()
    
    // Contact form modal should open
    cy.get('[data-testid="contact-form-modal"]').should('be.visible')
    cy.get('[data-testid="contact-form"]').should('be.visible')
    
    // Form should be pre-filled with work and author information
    cy.get('input[name="workId"]').should('have.value').and('not.be.empty')
    cy.get('input[name="authorId"]').should('have.value').and('not.be.empty')
    
    // Form should indicate it's a directed contact
    cy.get('[data-testid="contact-form-title"]').should('contain', 'Contact Author')
  })

  it('should submit directed contact form successfully', () => {
    // Open contact form
    cy.get('[data-testid="contact-author-button"]').click()
    cy.get('[data-testid="contact-form"]').should('be.visible')
    
    // Fill out form
    cy.fillContactForm({
      name: 'John Doe',
      email: 'john@example.com',
      company: 'Example Corp',
      message: 'I am interested in your VR work for our real estate project. Could we discuss potential collaboration?'
    })
    
    // Select category and budget
    cy.get('select[name="category"]').select('real-estate')
    cy.get('select[name="budgetRange"]').select('25k-50k')
    
    // Submit form
    cy.get('[data-testid="submit-contact-form"]').click()
    
    // Should show loading state
    cy.get('[data-testid="submit-contact-form"]').should('be.disabled')
    cy.get('[data-testid="loading-spinner"]').should('be.visible')
    
    // Should show success message
    cy.get('[data-testid="contact-success"]').should('be.visible')
    cy.get('[data-testid="contact-success"]').should('contain', 'Thank you')
    
    // Form should close after success
    cy.get('[data-testid="contact-form-modal"]').should('not.exist')
  })

  it('should handle contact form validation errors', () => {
    // Open contact form
    cy.get('[data-testid="contact-author-button"]').click()
    
    // Try to submit empty form
    cy.get('[data-testid="submit-contact-form"]').click()
    
    // Should show validation errors
    cy.get('[data-testid="error-name"]').should('be.visible')
    cy.get('[data-testid="error-email"]').should('be.visible')
    cy.get('[data-testid="error-message"]').should('be.visible')
    
    // Fill invalid email
    cy.get('input[name="email"]').type('invalid-email')
    cy.get('[data-testid="submit-contact-form"]').click()
    
    // Should show email format error
    cy.get('[data-testid="error-email"]').should('contain', 'valid email')
    
    // Fill too short message
    cy.get('input[name="name"]').type('John Doe')
    cy.get('textarea[name="message"]').type('Short')
    cy.get('[data-testid="submit-contact-form"]').click()
    
    // Should show message length error
    cy.get('[data-testid="error-message"]').should('contain', 'at least')
  })

  it('should display recommendations section', () => {
    // Scroll to recommendations
    cy.get('[data-testid="recommendations-section"]').scrollIntoView()
    cy.get('[data-testid="recommendations-section"]').should('be.visible')
    
    // Should have recommendation cards
    cy.get('[data-testid="recommendation-card"]').should('have.length.at.least', 1)
    
    // Test recommendation navigation
    cy.get('[data-testid="recommendation-card"]').first().click()
    
    // Should navigate to recommended work
    cy.url().should('include', '/works/')
    cy.get('[data-testid="work-detail-page"]').should('be.visible')
  })

  it('should handle comments section', () => {
    // Scroll to comments
    cy.get('[data-testid="comments-section"]').scrollIntoView()
    cy.get('[data-testid="comments-section"]').should('be.visible')
    
    // Should show existing comments or empty state
    cy.get('[data-testid="comments-list"]').should('be.visible')
    
    // Test comment form (if user is logged in)
    cy.get('[data-testid="comment-form"]').then(($form) => {
      if ($form.length > 0) {
        cy.get('textarea[name="comment"]').type('Great work! Very impressive VR experience.')
        cy.get('[data-testid="submit-comment"]').click()
        
        // Should show success message
        cy.get('[data-testid="comment-success"]').should('be.visible')
      }
    })
  })

  it('should handle media loading errors gracefully', () => {
    // Intercept media requests to simulate errors
    cy.intercept('GET', '**/*.jpg', { statusCode: 404 }).as('imageError')
    cy.intercept('GET', '**/*.mp4', { statusCode: 404 }).as('videoError')
    
    // Switch to images tab
    cy.get('[data-testid="media-tab-images"]').click()
    
    // Should show image error fallbacks
    cy.get('[data-testid="image-error-fallback"]').should('be.visible')
    
    // Switch to videos tab
    cy.get('[data-testid="media-tab-videos"]').click()
    
    // Should show video error fallbacks
    cy.get('[data-testid="video-error-fallback"]').should('be.visible')
  })

  it('should be responsive on mobile devices', () => {
    // Test mobile viewport
    cy.viewport('iphone-x')
    
    // Media viewer should be responsive
    cy.get('[data-testid="media-viewer"]').should('be.visible')
    
    // Tabs should be scrollable on mobile
    cy.get('[data-testid="media-tabs"]').should('be.visible')
    
    // Author card should be responsive
    cy.get('[data-testid="author-card"]').should('be.visible')
    
    // Contact button should be accessible
    cy.get('[data-testid="contact-author-button"]').should('be.visible')
    
    // Contact form should be mobile-friendly
    cy.get('[data-testid="contact-author-button"]').click()
    cy.get('[data-testid="contact-form"]').should('be.visible')
    
    // Form fields should be properly sized
    cy.get('input[name="name"]').should('be.visible')
    cy.get('textarea[name="message"]').should('be.visible')
  })

  it('should track analytics events', () => {
    // Mock analytics tracking
    cy.window().then((win) => {
      cy.stub(win, 'gtag').as('gtag')
    })
    
    // Page view should be tracked
    cy.get('@gtag').should('have.been.calledWith', 'event', 'page_view')
    
    // Like interaction should be tracked
    cy.get('[data-testid="like-button"]').click()
    cy.get('@gtag').should('have.been.calledWith', 'event', 'work_interaction')
    
    // Media interaction should be tracked
    cy.get('[data-testid="media-tab-images"]').click()
    cy.get('@gtag').should('have.been.calledWith', 'event', 'media_interaction')
    
    // Contact form submission should be tracked
    cy.get('[data-testid="contact-author-button"]').click()
    cy.fillContactForm({
      name: 'John Doe',
      email: 'john@example.com',
      message: 'I am interested in your VR work.'
    })
    cy.get('[data-testid="submit-contact-form"]').click()
    
    cy.get('@gtag').should('have.been.calledWith', 'event', 'lead_submit')
  })
})