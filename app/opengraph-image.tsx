import { ImageResponse } from 'next/og'

export const alt = 'Danúbia Nantes Personalizados'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          background: '#f4efe6',
          padding: '80px',
        }}
      >
        <div style={{ display: 'flex', fontSize: 24, letterSpacing: 6, color: '#9a3412' }}>ATELIÊ</div>
        <div style={{ display: 'flex', fontSize: 72, color: '#1c1917', marginTop: 12, lineHeight: 1.05 }}>
          Danúbia Nantes
        </div>
        <div style={{ display: 'flex', fontSize: 40, color: '#9a3412', marginTop: 8 }}>Personalizados</div>
        <div style={{ display: 'flex', fontSize: 28, color: '#57534e', marginTop: 28 }}>
          Miniaturas e canecas feitas para guardar.
        </div>
      </div>
    ),
    { ...size }
  )
}
