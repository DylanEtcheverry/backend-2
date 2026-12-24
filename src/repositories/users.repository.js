import * as usersDao from '../dao/users.dao.js';

export function findByEmail(email, includePassword = false) {
  return usersDao.findByEmail(email, includePassword);
}

export function createUser(userData) {
  return usersDao.createUser(userData);
}
