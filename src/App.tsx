import fr from './i18n/fr'

const unusedVariable = 'test'

function App() {
  return (
    <main>
      <h1>{fr.appTitle}</h1>
      <p>{fr.privacyNotice}</p>
    </main>
  )
}

export default App
