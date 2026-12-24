import User from '../models/User.js';

export function findByEmail(email, includePassword = false) {
  const query = User.findOne({ email });
  return includePassword ? query.select('+password') : query;
}

export function createUser(userData) {
  return User.create(userData);
}
