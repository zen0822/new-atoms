import { AppChrome } from './_components/AppChrome'
import { HomeCreateForm } from './_components/HomeCreateForm'

import styles from './_components/home.module.css'

const HomePage = () => (
  <AppChrome title="Atoms">
    <main className={styles.page}>
      <HomeCreateForm />
    </main>
  </AppChrome>
)

export default HomePage
