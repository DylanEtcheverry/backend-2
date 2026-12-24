import { loginUser, registerUser } from '../services/sessions.service.js';
import { env } from '../config/config.js';

export function getSessions(_req, res) {
  res.status(200).json({ status: 'success', payload: [] });
}

export async function register(req, res) {
  const user = await registerUser(req.body);
  res.status(201).json({ status: 'success', payload: user });
}

export async function login(req, res) {
  const { token } = await loginUser(req.body);

  res.cookie('currentUser', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    maxAge: 3600000,
  });

  res.status(200).json({
    status: 'success',
    message: 'Login correcto',
  });
}

export function current(req, res) {
  res.status(200).json({
    status: 'success',
    payload: {
      id: req.user.id,
      email: req.user.email,
      role: req.user.role,
    },
  });
}

export function logout(_req, res) {
  res.clearCookie('currentUser', {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
  });
  res.status(200).json({
    status: 'success',
    message: 'Sesión cerrada',
  });
}