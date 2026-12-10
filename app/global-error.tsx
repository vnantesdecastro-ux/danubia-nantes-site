'use client'

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="pt-BR">
      <body style={{ margin: 0, background: '#f4efe6', color: '#1c1917', fontFamily: 'Georgia, serif' }}>
        <main style={{ maxWidth: 560, margin: '12vh auto', padding: 24, textAlign: 'center' }}>
          <h1 style={{ fontSize: 40, fontWeight: 500 }}>A loja encontrou um erro</h1>
          <p style={{ color: '#57534e' }}>Recarregue a página. Se o problema continuar, tente de novo daqui a pouco.</p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              marginTop: 24,
              background: '#9a3412',
              color: '#fffaf5',
              border: 0,
              borderRadius: 999,
              padding: '12px 24px',
              fontWeight: 600,
            }}
          >
            Tentar de novo
          </button>
        </main>
      </body>
    </html>
  )
}
