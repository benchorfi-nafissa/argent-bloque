import { useState } from 'react';
import { AppProvider } from './app/AppContext';
import { useAppState } from './app/useAppState';
import { ImportScreen } from './features/import/ImportScreen';
import fr from './i18n/fr';
import { PrivacyBanner } from './ui/PrivacyBanner';

function AppContent() {
  const { state } = useAppState();
  const [step, setStep] = useState<'import' | 'columns'>('import');

  return (
    <>
      <PrivacyBanner />
      <main>
        <header style={{ padding: '12px 16px 0' }}>
          <h1 style={{ fontSize: '1.75rem', margin: '8px 0' }}>
            {fr.appTitle}
          </h1>
        </header>

        {step === 'import' ? (
          <ImportScreen onContinue={() => setStep('columns')} />
        ) : (
          <section style={{ padding: '20px 16px' }}>
            <p>{fr.import.nextStepPlaceholder}</p>
            <p>
              {state.datasets[0]?.courier} — {state.datasets[0]?.sourceName} (
              {state.datasets[0]?.raw?.rows.length ?? 0} lignes)
            </p>
          </section>
        )}
      </main>
    </>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
