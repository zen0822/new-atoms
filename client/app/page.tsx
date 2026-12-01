import { HomeCreateForm } from './_components/HomeCreateForm'

const HomePage = () => (
  <main
    style={{
      minHeight: '100vh',
      display: 'grid',
      placeItems: 'center',
      fontFamily: 'ui-sans-serif, system-ui, sans-serif',
      padding: 24,
    }}
  >
    <HomeCreateForm />
  </main>
)

export default HomePage
