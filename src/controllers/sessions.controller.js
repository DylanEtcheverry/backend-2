import { registerUser } from '../services/sessions.service.js';

export function getSessions(_req, res) {
  res.status(200).json({ status: 'success', payload: [] });
}

export async function register(req, res) {
  const user = await registerUser(req.body);
  res.status(201).json({ status: 'success', payload: user });
}