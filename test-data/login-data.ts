import { PASSWORD } from './users';

export const invalidLogins = [
  {
    case: 'invalid username',
    username: 'invalid_user',
    password: PASSWORD,
    expectedErrorMessage: 'Epic sadface: Username and password do not match any user in this service',
  },
  {
    case: 'invalid password',
    username: 'standard_user',
    password: 'wrong_pass123',
    expectedErrorMessage: 'Epic sadface: Username and password do not match any user in this service',
  },
  {
    case: 'empty username',
    username: '',
    password: PASSWORD,
    expectedErrorMessage: 'Epic sadface: Username is required',
  },
  {
    case: 'empty password',
    username: 'standard_user',
    password: '',
    expectedErrorMessage: 'Epic sadface: Password is required',
  },
  {
    case: 'empty username and password',
    username: '',
    password: '',
    expectedErrorMessage: 'Epic sadface: Username is required',
  },
];
