import { PlaceholderBadge } from '@atoms/components'

const HomePage = () => (
  <main
    style={{
      minHeight: '100vh',
      display: 'grid',
      placeItems: 'center',
      fontFamily: 'ui-sans-serif, system-ui, sans-serif',
      gap: 12,
    }}
  >
    <h1 style={{ margin: 0, fontSize: 28 }}>new-atoms</h1>
    <p style={{ margin: 0, color: '#556' }}>脚手架占位页（atoms-0000）</p>
    <PlaceholderBadge label="UI from @atoms/components" />
  </main>
)

export default HomePage
