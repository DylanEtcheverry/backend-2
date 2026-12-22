import * as usersDao from '../dao/users.dao.js';

export function findByEmail(email) {
  return usersDao.findByEmail(email);
}

export function createUser(userData) {
  return usersDao.createUser(userData);
}
