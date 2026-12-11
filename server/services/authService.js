import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { mutateCollection, readCollection } from '../storage/jsonStore.js';
import { sanitizeText } from '../utils/sanitize.js';

export function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash: _ignored, ...safeUser } = user;
  return safeUser;
}

export function signSessionToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export async function registerUser({ name, email, password, role }) {
  const cleanEmail = sanitizeText(email, 160).toLowerCase();
  const cleanName = sanitizeText(name, 100);
  const cleanRole = sanitizeText(role, 80) || 'Freelance Builder';

  const existing = (await readCollection('users')).find((u) => u.email === cleanEmail);
  if (existing) {
    const err = new Error('An account with this email already exists.');
    err.statusCode = 409;
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const now = new Date().toISOString();
  const newUser = {
    id: `usr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    email: cleanEmail,
    role: cleanRole,
    passwordHash,
    createdAt: now,
    updatedAt: now,
  };

  await mutateCollection('users', (users) => [...users, newUser]);

  // Seed a starter sample project for the newly registered user so they land in a live workspace
  const { buildInitialSeedData } = await import('../storage/seedData.js');
  const seed = buildInitialSeedData();
  const starterProject = {
    ...seed.projects[0],
    id: `audit-${Date.now()}`,
    userId: newUser.id,
    createdAt: now.slice(0, 10),
    updatedAt: now,
  };
  await mutateCollection('projects', (projects) => [starterProject, ...projects]);

  const token = signSessionToken(newUser);
  return { user: sanitizeUser(newUser), token };
}

export async function loginUser({ email, password }) {
  const cleanEmail = sanitizeText(email, 160).toLowerCase();
  const users = await readCollection('users');
  const user = users.find((u) => u.email === cleanEmail);

  if (!user) {
    const err = new Error('Invalid email or password.');
    err.statusCode = 401;
    throw err;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    const err = new Error('Invalid email or password.');
    err.statusCode = 401;
    throw err;
  }

  const token = signSessionToken(user);
  return { user: sanitizeUser(user), token };
}

export async function getUserById(userId) {
  const users = await readCollection('users');
  return sanitizeUser(users.find((u) => u.id === userId));
}

export async function updateUserProfile(userId, { name, role }) {
  const updated = await mutateCollection('users', (users) => {
    let target = null;
    const next = users.map((u) => {
      if (u.id !== userId) return u;
      target = {
        ...u,
        name: name ? sanitizeText(name, 100) : u.name,
        role: role ? sanitizeText(role, 80) : u.role,
        updatedAt: new Date().toISOString(),
      };
      return target;
    });
    return { data: next, value: target };
  });

  if (!updated) {
    const err = new Error('User not found.');
    err.statusCode = 404;
    throw err;
  }
  return sanitizeUser(updated);
}
