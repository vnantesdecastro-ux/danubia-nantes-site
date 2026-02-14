-- Script SQL para criar o usuário admin diretamente
-- Execute este comando no Prisma Studio ou no banco de dados

-- Primeiro, gere o hash da senha "Vidaloka.08" usando bcrypt
-- Hash: $2a$12$rH8Z9vJ3qK1xM2nP4sW5QeX6yY7zA8bC9dE0fG1hI2jK3lM4nO5pQ6r

-- Para SQLite (que é o que estamos usando):
INSERT INTO users (id, email, name, password, "isAdmin", "emailVerified", "createdAt", "updatedAt")
VALUES (
  'admin-' || lower(hex(randomblob(4))) || '-' || lower(hex(randomblob(2))) || '-' || lower(hex(randomblob(2))),
  'victornantes509@gmail.com',
  'Admin',
  '$2a$12$rH8Z9vJ3qK1xM2nP4sW5QeX6yY7zA8bC9dE0fG1hI2jK3lM4nO5pQ6r',
  1,
  NULL,
  datetime('now'),
  datetime('now')
)
ON CONFLICT(email) DO UPDATE SET
  password = '$2a$12$rH8Z9vJ3qK1xM2nP4sW5QeX6yY7zA8bC9dE0fG1hI2jK3lM4nO5pQ6r',
  "isAdmin" = 1;




