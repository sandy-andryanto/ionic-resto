describe('Login screen', () => {
  it('opens the sign-in page for a signed-out visitor', () => {
    cy.visit('/')
    cy.contains('Login to your account')
  })
})
