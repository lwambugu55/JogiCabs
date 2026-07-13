import { Link, useParams } from 'react-router-dom'
import Header from '../components/Header'
import { INFO_CONTENT } from '../lib/infoContent'

export default function InfoPage() {
  const { slug } = useParams<{ slug: string }>()
  const content = slug ? INFO_CONTENT[slug] : undefined

  if (!content) {
    return (
      <div style={{ minHeight: '100vh', background: '#fbf9f9', color: '#1b1c1c' }}>
        <Header />
        <div style={{ maxWidth: 640, margin: '0 auto', padding: 'clamp(40px, 8vw, 96px) 20px', textAlign: 'center' }}>
          <h1 style={{ fontWeight: 800, fontSize: 26, margin: '0 0 12px' }}>Page not found</h1>
          <p style={{ color: '#5f5e5e', fontSize: 14.5, margin: '0 0 20px' }}>
            We couldn't find that page.
          </p>
          <Link to="/" style={{ color: '#145C30', fontWeight: 700, textDecoration: 'none' }}>
            ← Back to home
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: '#fbf9f9', color: '#1b1c1c' }}>
      <Header />

      <div style={{ maxWidth: 720, margin: '0 auto', padding: 'clamp(32px, 6vw, 64px) clamp(16px, 4vw, 40px) 80px' }}>
        <h1
          style={{
            fontWeight: 800,
            fontSize: 'clamp(28px, 4vw, 38px)',
            letterSpacing: '-0.02em',
            margin: '0 0 12px',
            color: '#1b1c1c',
          }}
        >
          {content.title}
        </h1>
        <p style={{ fontSize: 17, color: '#145C30', fontWeight: 700, margin: '0 0 28px' }}>{content.tagline}</p>

        <div
          style={{
            background: '#ffffff',
            border: '1px solid #e3e2e2',
            borderRadius: 16,
            padding: 'clamp(24px, 4vw, 32px)',
            boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          {content.paragraphs.map((p) => (
            <p key={p} style={{ fontSize: 15, lineHeight: 1.7, color: '#40493d', margin: 0 }}>
              {p}
            </p>
          ))}

          {content.bullets && (
            <ul style={{ margin: 0, padding: '0 0 0 20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {content.bullets.map((b) => (
                <li key={b} style={{ fontSize: 14.5, color: '#1b1c1c', fontWeight: 600 }}>
                  {b}
                </li>
              ))}
            </ul>
          )}

          <Link
            to={content.cta.to}
            style={{
              alignSelf: 'flex-start',
              marginTop: 8,
              padding: '12px 24px',
              borderRadius: 9999,
              background: '#145C30',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: 13.5,
              textDecoration: 'none',
            }}
          >
            {content.cta.label}
          </Link>
        </div>
      </div>
    </div>
  )
}
