import jwt from 'jsonwebtoken';
import { env } from '../config/config.js';

export function signToken(payload) {
  if (!env.jwtSecret) {
    throw new Error('La variable de entorno JWT_SECRET es obligatoria');
  }

  return jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

export function verifyToken(token) {
  if (!env.jwtSecret) {
    throw new Error('La variable de entorno JWT_SECRET es obligatoria');
  }

  return jwt.verify(token, env.jwtSecret);
}
