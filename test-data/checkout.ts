export const validCustomer = {
    firstName: 'Juan',
    lastName: 'dela Cruz',
    zipCode: '101',
}

export const missingFieldCases = [
    {
        missing: 'first name',
        customerDetails: { ...validCustomer, firstName: ''},
        expectedErrorMessage: 'Error: First Name is required',
    },
    {
        missing: 'last name',
        customerDetails: { ...validCustomer, lastName: ''},
      expectedErrorMessage: 'Error: Last Name is required',

    },
    {
        missing: 'zip code',
        customerDetails: { ...validCustomer, zipCode: ''},
        expectedErrorMessage: 'Error: Postal Code is required',

    },
]
