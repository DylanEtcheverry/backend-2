import User from '../models/User.js';

export function findByEmail(email) {
  return User.findOne({ email });
}

export function createUser(userData) {
  return User.create(userData);
}
