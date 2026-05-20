import Link from 'next/link'
import Hero from './components/Hero'
import FeatureList from './components/FeatureList'

export default function Home() {
  return (
    <>
      <Hero />
      <main>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Link
            href="/login"
            style={{
              display: 'inline-block',
              padding: '0.75rem 1.5rem',
              background: '#3b82f6',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '6px',
              fontWeight: '500'
            }}
          >
            Go to Login
          </Link>
        </div>
        <FeatureList />
      </main>
    </>
  )
}
