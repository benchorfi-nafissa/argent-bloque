import { useState } from 'react';
import { AppProvider } from './app/AppContext';
import { useAppState } from './app/useAppState';
import { ColumnMappingScreen } from './features/columns/ColumnMappingScreen';
import { ImportScreen } from './features/import/ImportScreen';
import fr from './i18n/fr';
import { PrivacyBanner } from './ui/PrivacyBanner';

function AppContent() {
  const { state } = useAppState();
  const [step, setStep] = useState<'import' | 'columns' | 'statuses'>('import');
  const activeDataset = state.datasets[state.datasets.length - 1];

  return (
    <>
      <PrivacyBanner />
      <main>
        <header style={{ padding: '12px 16px 0' }}>
          <h1 style={{ fontSize: '1.75rem', margin: '8px 0' }}>
            {fr.appTitle}
          </h1>
        </header>

        {step === 'import' && (
          <ImportScreen onContinue={() => setStep('columns')} />
        )}

        {step === 'columns' && activeDataset && (
          <ColumnMappingScreen
            dataset={activeDataset}
            onBack={() => setStep('import')}
            onContinue={() => setStep('statuses')}
          />
        )}

        {step === 'statuses' && activeDataset && (
          <section style={{ padding: '20px 16px' }}>
            <p>{fr.columns.nextStepPlaceholder}</p>
            <p>
              {activeDataset.courier} — {activeDataset.sourceName}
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
