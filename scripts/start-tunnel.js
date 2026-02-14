const localtunnel = require('localtunnel');
const http = require('http');

// Função para verificar se o servidor está rodando
function checkServer(port, maxAttempts = 30) {
  return new Promise((resolve, reject) => {
    let attempts = 0;
    
    const check = () => {
      attempts++;
      const req = http.get(`http://localhost:${port}`, (res) => {
        resolve(true);
      });
      
      req.on('error', () => {
        if (attempts >= maxAttempts) {
          reject(new Error(`Servidor não está rodando na porta ${port}. Execute "npm run dev" primeiro.`));
        } else {
          setTimeout(check, 1000);
        }
      });
    };
    
    check();
  });
}

(async () => {
  try {
    console.log('🔍 Verificando se o servidor está rodando na porta 3000...\n');
    
    await checkServer(3000);
    console.log('✅ Servidor encontrado! Criando túnel...\n');
    
    const tunnel = await localtunnel({ 
      port: 3000, 
      subdomain: 'danubia-nantes' 
    });

    console.log('\n🌐═══════════════════════════════════════════════════');
    console.log('   URL PÚBLICA GERADA:');
    console.log(`   ${tunnel.url}`);
    console.log('═══════════════════════════════════════════════════\n');
    
    console.log('📋 PRÓXIMOS PASSOS:');
    console.log('   1. Adicione esta URL no arquivo .env:');
    console.log(`      NEXT_PUBLIC_SITE_URL=${tunnel.url}\n`);
    console.log('   2. Reinicie o servidor Next.js (Ctrl+C e depois npm run dev)\n');
    console.log('   3. Use esta URL para configurar o webhook no Mercado Pago:');
    console.log(`      ${tunnel.url}/api/payment/webhook\n`);
    
    console.log('⚠️  MANTENHA ESTE TERMINAL ABERTO!');
    console.log('⚠️  Para parar o túnel, pressione Ctrl+C\n');

    tunnel.on('close', () => {
      console.log('\n❌ Tunnel fechado');
      process.exit(0);
    });

    // Tratar erros
    tunnel.on('error', (err) => {
      console.error('❌ Erro no túnel:', err.message);
      process.exit(1);
    });

  } catch (error) {
    console.error('\n❌ Erro:', error.message);
    console.log('\n💡 Dica: Execute "npm run dev" em outro terminal primeiro!\n');
    process.exit(1);
  }
})();
