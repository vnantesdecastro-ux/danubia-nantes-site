const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, '../prisma/dev.db');
const db = new sqlite3.Database(dbPath);

const email = 'victornantes509@gmail.com';

db.get("SELECT * FROM users WHERE email = ?", [email], async (err, row) => {
  if (err) {
    console.error('❌ Erro:', err);
    db.close();
    return;
  }

  if (!row) {
    console.log('❌ Usuário não encontrado!');
    db.close();
    return;
  }

  console.log('✅ Usuário encontrado:');
  console.log('   Email:', row.email);
  console.log('   Nome:', row.name);
  console.log('   É Admin:', row.isAdmin === 1 ? 'Sim' : 'Não');
  console.log('   Tem senha:', row.password ? 'Sim' : 'Não');
  
  if (row.password) {
    console.log('   Hash da senha:', row.password.substring(0, 20) + '...');
    
    // Testar senha
    const isValid = await bcrypt.compare('Vidaloka.08', row.password);
    console.log('   Senha "Vidaloka.08" é válida:', isValid ? '✅ Sim' : '❌ Não');
    
    if (!isValid) {
      console.log('\n⚠️  Senha não confere! Vamos atualizar...');
      const newHash = await bcrypt.hash('Vidaloka.08', 12);
      db.run(
        'UPDATE users SET password = ?, "isAdmin" = 1 WHERE email = ?',
        [newHash, email],
        (updateErr) => {
          if (updateErr) {
            console.error('❌ Erro ao atualizar:', updateErr);
          } else {
            console.log('✅ Senha atualizada com sucesso!');
          }
          db.close();
        }
      );
    } else {
      console.log('\n✅ Tudo OK! O usuário está correto.');
      db.close();
    }
  } else {
    console.log('\n⚠️  Usuário sem senha! Vamos criar...');
    const newHash = await bcrypt.hash('Vidaloka.08', 12);
    db.run(
      'UPDATE users SET password = ?, "isAdmin" = 1 WHERE email = ?',
      [newHash, email],
      (updateErr) => {
        if (updateErr) {
          console.error('❌ Erro ao atualizar:', updateErr);
        } else {
          console.log('✅ Senha criada com sucesso!');
        }
        db.close();
      }
    );
  }
});




