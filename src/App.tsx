import { useState } from 'react';
import { AppProvider } from './app/AppContext';
import { formatDateFr } from './app/today';
import { useAppState } from './app/useAppState';
import { deriveParcel } from './domain/compute/deriveParcel';
import { summarize } from './domain/compute/summarize';
import { ColumnMappingScreen } from './features/columns/ColumnMappingScreen';
import { ImportScreen } from './features/import/ImportScreen';
import { SettingsPanel } from './features/settings/SettingsPanel';
import { StatusMappingScreen } from './features/statuses/StatusMappingScreen';
import fr from './i18n/fr';
import { PrivacyBanner } from './ui/PrivacyBanner';

function AppContent() {
  const { state, isSimulatedToday, dispatch } = useAppState();
  const [step, setStep] = useState<
    'import' | 'columns' | 'statuses' | 'summary'
  >('import');
  const [showSettings, setShowSettings] = useState(false);
  const activeDataset = state.datasets[state.datasets.length - 1];

  const readyParcels = state.datasets.flatMap((ds) =>
    ds.stage === 'ready' ? (ds.parcels ?? []) : [],
  );
  const readyIssues = state.datasets.flatMap((ds) =>
    ds.stage === 'ready' ? (ds.issues ?? []) : [],
  );
  const derivedParcels = readyParcels.map((parcel) =>
    deriveParcel(parcel, state.settings, state.today),
  );
  const summary = summarize(derivedParcels, readyIssues);

  return (
    <>
      <PrivacyBanner />
      <main>
        <header
          style={{
            padding: '12px 16px 0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <h1 style={{ fontSize: '1.75rem', margin: '8px 0' }}>
            {fr.appTitle}
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {isSimulatedToday && (
              <span
                style={{
                  fontSize: '0.8rem',
                  padding: '4px 10px',
                  borderRadius: '999px',
                  background: 'var(--accent-bg)',
                  border: '1px solid var(--accent-border)',
                  color: 'var(--text-h)',
                  fontWeight: 600,
                }}
              >
                {fr.settings.simulatedDateBadge(formatDateFr(state.today))}
              </span>
            )}
            <button
              type="button"
              onClick={() => setShowSettings((prev) => !prev)}
              style={{
                padding: '6px 12px',
                borderRadius: '8px',
                border: '1px solid var(--border)',
                background: 'var(--bg)',
                color: 'var(--text-h)',
                font: 'inherit',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {fr.settings.toggleButton}
            </button>
          </div>
        </header>

        {showSettings && (
          <div style={{ padding: '0 16px' }}>
            <SettingsPanel />
          </div>
        )}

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
          <StatusMappingScreen
            dataset={activeDataset}
            onBack={() => setStep('columns')}
            onContinue={() => setStep('summary')}
            onReimport={() => {
              dispatch({
                type: 'REMOVE_DATASET',
                payload: { id: activeDataset.id },
              });
              setStep('import');
            }}
          />
        )}

        {step === 'summary' && activeDataset && (
          <section style={{ padding: '20px 16px' }}>
            <p>{fr.statuses.summaryPlaceholder}</p>
            <p>
              {activeDataset.courier} — {activeDataset.parcels?.length ?? 0}{' '}
              colis prêts · {summary.global.lateCount} en retard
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
