import nodemailer from 'nodemailer'
import * as dotenv from 'dotenv'
import { resolve } from 'path'
import { STORE_NAME } from '../lib/brand'

// Carregar variáveis de ambiente
dotenv.config({ path: resolve(process.cwd(), '.env') })

async function testEmail() {
  console.log('🧪 Testando configuração de email...\n')

  // Verificar variáveis
  const emailUser = process.env.EMAIL_USER
  const emailPass = process.env.EMAIL_PASS
  const emailHost = process.env.EMAIL_HOST || 'smtp.gmail.com'
  const emailPort = process.env.EMAIL_PORT || '587'

  console.log('📋 Configuração:')
  console.log(`   Host: ${emailHost}`)
  console.log(`   Port: ${emailPort}`)
  console.log(`   User: ${emailUser}`)
  console.log(`   Pass: ${emailPass ? '***' + emailPass.slice(-4) : 'NÃO CONFIGURADO'}\n`)

  if (!emailUser || !emailPass) {
    console.error('❌ EMAIL_USER ou EMAIL_PASS não configurados!')
    process.exit(1)
  }

  // Criar transporter
  const transporter = nodemailer.createTransport({
    host: emailHost,
    port: parseInt(emailPort),
    secure: false, // true para 465, false para outras portas
    auth: {
      user: emailUser,
      pass: emailPass,
    },
    tls: {
      rejectUnauthorized: false, // Ignorar erro de certificado SSL
    },
  })

  // Testar conexão
  console.log('🔌 Testando conexão com servidor SMTP...')
  try {
    await transporter.verify()
    console.log('✅ Conexão com servidor SMTP OK!\n')
  } catch (error: any) {
    console.error('❌ Erro ao conectar com servidor SMTP:')
    console.error(`   ${error.message}\n`)
    
    if (error.code === 'EAUTH') {
      console.error('⚠️  ERRO DE AUTENTICAÇÃO!')
      console.error('   Verifique se:')
      console.error('   1. A senha de app está correta')
      console.error('   2. A verificação em 2 etapas está ativada')
      console.error('   3. A senha de app foi criada corretamente\n')
    }
    
    process.exit(1)
  }

  // Enviar email de teste
  console.log('📧 Enviando email de teste...')
  try {
    const info = await transporter.sendMail({
      from: `"${STORE_NAME}" <${emailUser}>`,
      to: emailUser, // Enviar para o próprio email
      subject: `🧪 Teste de Email - ${STORE_NAME}`,
      html: `
        <h1>Email de Teste</h1>
        <p>Se você recebeu este email, a configuração está funcionando! ✅</p>
        <p>Data: ${new Date().toLocaleString('pt-BR')}</p>
      `,
    })

    console.log('✅ Email enviado com sucesso!')
    console.log(`   Message ID: ${info.messageId}`)
    console.log(`   Enviado para: ${emailUser}\n`)
    console.log('📬 Verifique sua caixa de entrada (e pasta de spam)!\n')
  } catch (error: any) {
    console.error('❌ Erro ao enviar email:')
    console.error(`   ${error.message}\n`)
    process.exit(1)
  }
}

testEmail().catch(console.error)

