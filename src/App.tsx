import { useState } from 'react';
import { AppProvider } from './app/AppContext';
import { formatDateFr } from './app/today';
import { useAppState } from './app/useAppState';
import { ColumnMappingScreen } from './features/columns/ColumnMappingScreen';
import { ImportScreen } from './features/import/ImportScreen';
import { PrivacyScreen } from './features/privacy/PrivacyScreen';
import { ReportScreen } from './features/report/ReportScreen';
import { SettingsPanel } from './features/settings/SettingsPanel';
import { StatusMappingScreen } from './features/statuses/StatusMappingScreen';
import { SummaryScreen } from './features/summary/SummaryScreen';
import fr from './i18n/fr';
import { PrivacyBanner } from './ui/PrivacyBanner';

type AppStep = 'import' | 'columns' | 'statuses' | 'summary' | 'report';

function AppContent() {
  const { state, isSimulatedToday, dispatch } = useAppState();
  const [step, setStep] = useState<AppStep>('import');
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const activeDataset = state.datasets[state.datasets.length - 1];
  const hasReadyDatasets = state.datasets.some((ds) => ds.stage === 'ready');

  return (
    <>
      <PrivacyBanner onOpenPrivacy={() => setShowPrivacy(true)} />
      <main>
        <header
          className="no-print"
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
            {hasReadyDatasets && (step !== 'summary' || showPrivacy) && (
              <button
                type="button"
                onClick={() => {
                  setShowPrivacy(false);
                  setStep('summary');
                }}
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  border: 'none',
                  background: 'var(--accent)',
                  color: '#fff',
                  font: 'inherit',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {fr.summary.viewSummaryButton}
              </button>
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

        {showSettings && !showPrivacy && (
          <div className="no-print" style={{ padding: '0 16px' }}>
            <SettingsPanel />
          </div>
        )}

        {showPrivacy ? (
          <PrivacyScreen onBack={() => setShowPrivacy(false)} />
        ) : (
          <>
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

            {step === 'summary' && (
              <SummaryScreen
                onImportClick={() => setStep('import')}
                onReportClick={() => setStep('report')}
              />
            )}

            {step === 'report' && (
              <ReportScreen onBack={() => setStep('summary')} />
            )}
          </>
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
