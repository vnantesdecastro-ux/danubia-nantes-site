const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../prisma/dev.db');
const db = new sqlite3.Database(dbPath);

// Hash da senha "Vidaloka.08"
const passwordHash = '$2b$12$PhdeTihY3TZsNREmgrqIme0QxpWwDlloHjfO3iwLBqz.tIZfVUObq';
const email = 'victornantes509@gmail.com';
const name = 'Admin';

// Gerar ID único
const id = 'admin-' + Math.random().toString(36).substring(2, 15);
const now = new Date().toISOString();

db.serialize(() => {
  // Verificar se usuário já existe
  db.get("SELECT id FROM users WHERE email = ?", [email], (err, row) => {
    if (err) {
      console.error('Erro:', err);
      db.close();
      return;
    }

    if (row) {
      // Atualizar usuário existente
      db.run(
        `UPDATE users SET password = ?, "isAdmin" = 1, name = ?, "updatedAt" = ? WHERE email = ?`,
        [passwordHash, name, now, email],
        function(err) {
          if (err) {
            console.error('❌ Erro ao atualizar:', err);
          } else {
            console.log('✅ Usuário atualizado com sucesso!');
            console.log('📧 Email:', email);
            console.log('🔑 Senha: Vidaloka.08');
            console.log('👤 É Admin: Sim');
          }
          db.close();
        }
      );
    } else {
      // Criar novo usuário
      db.run(
        `INSERT INTO users (id, email, name, password, "isAdmin", "createdAt", "updatedAt") VALUES (?, ?, ?, ?, 1, ?, ?)`,
        [id, email, name, passwordHash, now, now],
        function(err) {
          if (err) {
            console.error('❌ Erro ao criar:', err);
          } else {
            console.log('✅ Usuário admin criado com sucesso!');
            console.log('📧 Email:', email);
            console.log('🔑 Senha: Vidaloka.08');
            console.log('👤 É Admin: Sim');
          }
          db.close();
        }
      );
    }
  });
});




