import * as usersRepository from '../repositories/users.repository.js';
import { comparePassword, hashPassword } from '../utils/hash.js';
import { signToken } from '../utils/jwt.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_BYTES = 72;

function createError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export function validateRegistration(input) {
  const body = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const requiredFields = ['first_name', 'last_name', 'email', 'password'];

  if (
    requiredFields.some(
      (field) => typeof body[field] !== 'string' || body[field].trim() === '',
    )
  ) {
    throw createError(400, 'Faltan campos obligatorios');
  }

  const email = body.email.trim().toLowerCase();
  if (!EMAIL_PATTERN.test(email)) {
    throw createError(400, 'El email no tiene un formato válido');
  }

  if (body.password.length < MIN_PASSWORD_LENGTH) {
    throw createError(400, `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`);
  }

  if (Buffer.byteLength(body.password, 'utf8') > MAX_PASSWORD_BYTES) {
    throw createError(400, 'La contraseña no puede superar 72 bytes');
  }

  return {
    first_name: body.first_name.trim(),
    last_name: body.last_name.trim(),
    email,
    password: body.password,
  };
}

function toPublicUser(user) {
  return {
    id: user.id,
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
    role: user.role,
  };
}

export async function registerUser(input, repository = usersRepository) {
  const registration = validateRegistration(input);
  const existingUser = await repository.findByEmail(registration.email);

  if (existingUser) {
    throw createError(409, 'El email ya está registrado');
  }

  const password = await hashPassword(registration.password);
  let user;

  try {
    user = await repository.createUser({
      first_name: registration.first_name,
      last_name: registration.last_name,
      email: registration.email,
      password,
    });
  } catch (error) {
    if (error.code === 11000) {
      throw createError(409, 'El email ya está registrado');
    }

    throw error;
  }

  return toPublicUser(user);
}

export function validateLogin(input) {
  const body = input && typeof input === 'object' && !Array.isArray(input) ? input : {};

  if (
    typeof body.email !== 'string' ||
    body.email.trim() === '' ||
    typeof body.password !== 'string' ||
    body.password === ''
  ) {
    throw createError(401, 'Credenciales inválidas');
  }

  return {
    email: body.email.trim().toLowerCase(),
    password: body.password,
  };
}

export async function loginUser(input, repository = usersRepository) {
  const login = validateLogin(input);
  const user = await repository.findByEmail(login.email, true);

  if (
    !user ||
    typeof user.password !== 'string' ||
    !(await comparePassword(login.password, user.password))
  ) {
    throw createError(401, 'Credenciales inválidas');
  }

  const payload = {
    id: user.id,
    email: user.email,
    role: user.role,
  };
  const token = signToken(payload);

  return { user: payload, token };
}
