import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import bcrypt from 'bcrypt';
import User from '../src/models/User.js';
import app from '../src/app.js';
import { errorHandler } from '../src/middlewares/errorHandler.js';
import {
  registerUser,
  validateRegistration,
} from '../src/services/sessions.service.js';
import { hashPassword } from '../src/utils/hash.js';

test('normalizes email and ignores fields outside the public registration contract', () => {
  const registration = validateRegistration({
    first_name: ' Ana ',
    last_name: ' Perez ',
    email: ' Ana@Mail.com ',
    password: 'Secreta123',
    role: 'admin',
  });

  assert.deepEqual(registration, {
    first_name: 'Ana',
    last_name: 'Perez',
    email: 'ana@mail.com',
    password: 'Secreta123',
  });
});

test('rejects missing registration fields, invalid email, and short passwords', () => {
  assert.throws(
    () => validateRegistration({ first_name: 'Ana' }),
    { statusCode: 400, message: 'Faltan campos obligatorios' },
  );
  assert.throws(
    () =>
      validateRegistration({
        first_name: 'Ana',
        last_name: 'Perez',
        email: 'not-an-email',
        password: 'Secreta123',
      }),
    { statusCode: 400, message: 'El email no tiene un formato válido' },
  );
  assert.throws(
    () =>
      validateRegistration({
        first_name: 'Ana',
        last_name: 'Perez',
        email: 'ana@example.com',
        password: 'short',
      }),
    { statusCode: 400, message: 'La contraseña debe tener al menos 8 caracteres' },
  );
});

test('hashes passwords with bcrypt and omits the password when serializing a user', async () => {
  const password = 'Secreta123';
  const hashedPassword = await hashPassword(password);
  const user = new User({
    first_name: 'Ana',
    last_name: 'Perez',
    email: 'ana@example.com',
    password: hashedPassword,
  });

  assert.notEqual(hashedPassword, password);
  assert.equal(await bcrypt.compare(password, hashedPassword), true);
  assert.equal(user.role, 'user');
  assert.equal(user.toJSON().password, undefined);
  assert.equal(new User().role, 'user');
  assert.deepEqual(User.schema.path('role').enumValues, ['user', 'organizer', 'admin']);
  assert.equal(User.schema.path('password').options.select, false);
});

test('error handler returns client error statuses and messages while hiding server errors', () => {
  const originalConsoleError = console.error;
  console.error = () => {};

  try {
    for (const [error, expectedStatus, expectedMessage] of [
      [
        Object.assign(new Error('El email ya está registrado'), { statusCode: 409 }),
        409,
        'El email ya está registrado',
      ],
      [new Error('detalle interno'), 500, 'Error interno del servidor'],
    ]) {
      let actualStatus;
      let actualBody;
      const response = {
        status(statusCode) {
          actualStatus = statusCode;
          return this;
        },
        json(body) {
          actualBody = body;
          return this;
        },
      };

      errorHandler(error, {}, response, () => {});

      assert.equal(actualStatus, expectedStatus);
      assert.deepEqual(actualBody, { status: 'error', message: expectedMessage });
    }
  } finally {
    console.error = originalConsoleError;
  }
});

test('registers a user without exposing the hashed password or accepting the requested role', async () => {
  let createdUser;
  const repository = {
    async findByEmail() {
      return null;
    },
    async createUser(userData) {
      createdUser = userData;
      return { id: 'user-id', ...userData, role: 'user' };
    },
  };

  const result = await registerUser(
    {
      first_name: 'Ana',
      last_name: 'Perez',
      email: 'Ana@Mail.com',
      password: 'Secreta123',
      role: 'admin',
    },
    repository,
  );

  assert.equal(createdUser.email, 'ana@mail.com');
  assert.notEqual(createdUser.password, 'Secreta123');
  assert.equal(await bcrypt.compare('Secreta123', createdUser.password), true);
  assert.equal(Object.hasOwn(createdUser, 'role'), false);
  assert.deepEqual(result, {
    id: 'user-id',
    first_name: 'Ana',
    last_name: 'Perez',
    email: 'ana@mail.com',
    role: 'user',
  });
  assert.equal(Object.hasOwn(result, 'password'), false);
});

test('rejects duplicate email before creating a user', async () => {
  let createCalled = false;
  const repository = {
    async findByEmail() {
      return { id: 'existing-user' };
    },
    async createUser() {
      createCalled = true;
    },
  };

  await assert.rejects(
    () =>
      registerUser(
        {
          first_name: 'Ana',
          last_name: 'Perez',
          email: 'ana@example.com',
          password: 'Secreta123',
        },
        repository,
      ),
    { statusCode: 409, message: 'El email ya está registrado' },
  );
  assert.equal(createCalled, false);
});

test('maps a concurrent duplicate email insert to conflict', async () => {
  const repository = {
    async findByEmail() {
      return null;
    },
    async createUser() {
      throw Object.assign(new Error('duplicate key'), { code: 11000 });
    },
  };

  await assert.rejects(
    () =>
      registerUser(
        {
          first_name: 'Ana',
          last_name: 'Perez',
          email: 'ana@example.com',
          password: 'Secreta123',
        },
        repository,
      ),
    { statusCode: 409, message: 'El email ya está registrado' },
  );
});

test('POST /api/sessions/register returns a 400 response for missing fields', async (context) => {
  const server = app.listen(0);
  await once(server, 'listening');
  context.after(
    () =>
      new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  );

  const originalConsoleError = console.error;
  console.error = () => {};
  try {
    const response = await fetch(
      `http://127.0.0.1:${server.address().port}/api/sessions/register`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ first_name: 'Ana' }),
      },
    );

    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), {
      status: 'error',
      message: 'Faltan campos obligatorios',
    });
  } finally {
    console.error = originalConsoleError;
  }
});
