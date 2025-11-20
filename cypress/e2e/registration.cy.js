describe('Intelligent Registration - Automation', () => {
  const base = 'http://localhost:8080'; // change if different

  beforeEach(()=>{
    cy.visit(base);
    cy.log('URL: ' + cy.url());
  });

  it('Flow A - Negative Scenario: Missing Last Name', () => {
    cy.title().then(t => cy.log('Page title: ' + t));
    // Fill fields; skip last name
    cy.get('#firstName').type('TestFirst');
    // lastName skipped
    cy.get('#email').type('test.user@example.com');
    cy.get('#phone').type('+911234567890');
    cy.get('input[name="gender"][value="Male"]').check();
    cy.get('#country').select('IN');
    cy.get('#state').select('GJ'); // assumes present
    cy.get('#city').select('Vadodara');
    cy.get('#password').type('Aa123456');
    cy.get('#confirmPassword').type('Aa123456');
    cy.get('#terms').check();

    // Try submit
    cy.get('#submitBtn').click({force:true});

    // Validate error for missing last name
    cy.get('#err-lastName').should('contain','This field is required');

    // Error fields highlighted (lastName should have class 'error')
    cy.get('#lastName').should('have.class','error');

    // Capture screenshot
    cy.screenshot('error-state');
  });

  it('Flow B - Positive Scenario: Full valid submission', () => {
    // refill all fields valid
    cy.get('#firstName').clear().type('TestFirst');
    cy.get('#lastName').clear().type('TestLast');
    cy.get('#email').clear().type('test.user2@example.com');
    cy.get('#phone').clear().type('+911234567891');
    cy.get('input[name="gender"][value="Male"]').check();
    cy.get('#country').select('IN');
    cy.get('#state').select('GJ');
    cy.get('#city').select('Vadodara');
    cy.get('#password').clear().type('Aa123456');
    cy.get('#confirmPassword').clear().type('Aa123456');
    cy.get('#terms').check();

    // Wait a small moment for validation
    cy.get('#submitBtn').should('not.be.disabled').click();

    // Validate success message appears
    cy.get('#form-messages .success').should('exist').and('contain','Registration Successful');

    // Form fields reset (firstName should be empty)
    cy.get('#firstName').should('have.value','');

    // screenshot success
    cy.screenshot('success-state');
  });

  it('Flow C - Form Logic Validation', () => {
    // Country changes states
    cy.get('#country').select('US');
    cy.get('#state option').should('have.length.greaterThan', 1);

    cy.get('#state').select('CA');
    cy.get('#city option ').should('have.length.greaterThan', 1); // cities update

    // Password strength validated (use weak and strong)
    cy.get('#password').clear().type('abc'); // weak
    cy.get('#pwdMeter').should('have.value', 0);

    cy.get('#password').clear().type('Abc12345!'); // stronger
    cy.get('#pwdMeter').invoke('val').should('be.gte',2);

    // Wrong confirm password test
    cy.get('#confirmPassword').clear().type('Mismatch1');
    cy.get('#confirmPassword').blur();
    cy.get('#err-confirmPassword').should('contain','Passwords do not match');

    // disable submit until all valid
    cy.get('#submitBtn').should('be.disabled');

    // make fields valid and enable submit
    cy.get('#firstName').type('A');
    cy.get('#lastName').type('B');
    cy.get('#email').type('ok@example.com');
    cy.get('#phone').type('+11234567890');
    cy.get('input[name="gender"][value="Male"]').check();
    cy.get('#state').select('CA');
    cy.get('#city').select('Los Angeles');
    cy.get('#password').clear().type('Abc12345!');
    cy.get('#confirmPassword').clear().type('Abc12345!');
    cy.get('#terms').check();

    cy.get('#submitBtn').should('not.be.disabled');
  });

});
