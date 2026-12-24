import { useEffect, useRef, useState } from 'react';
import { AppProvider } from './app/AppContext';
import { formatDateFr } from './app/today';
import { useAppState } from './app/useAppState';
import { DEMO_TODAY, loadDemoDatasets } from './demo/loadDemoDatasets';
import { ColumnMappingScreen } from './features/columns/ColumnMappingScreen';
import { ImportScreen } from './features/import/ImportScreen';
import { PrivacyScreen } from './features/privacy/PrivacyScreen';
import { ReportScreen } from './features/report/ReportScreen';
import { SettingsPanel } from './features/settings/SettingsPanel';
import { StatusMappingScreen } from './features/statuses/StatusMappingScreen';
import { SummaryScreen } from './features/summary/SummaryScreen';
import fr from './i18n/fr';
import { ErrorBoundary } from './ui/ErrorBoundary';
import { PrivacyBanner } from './ui/PrivacyBanner';
import { Stepper, type StepId } from './ui/Stepper';

function AppContent() {
  const { state, isSimulatedToday, dispatch } = useAppState();
  const [step, setStep] = useState<StepId>('import');
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const mainContentRef = useRef<HTMLDivElement>(null);
  const hasNavigatedRef = useRef(false);

  const activeDataset = state.datasets[state.datasets.length - 1];
  const hasReadyDatasets = state.datasets.some((ds) => ds.stage === 'ready');
  const isDemoMode = state.datasets.some((ds) => ds.id.startsWith('demo-'));
  const showSimulatedBadge = isSimulatedToday || isDemoMode;
  const canAccessColumns = activeDataset?.raw !== undefined;
  const canAccessStatuses =
    activeDataset?.raw !== undefined &&
    activeDataset?.columnMapping !== undefined;

  function navigateTo(nextStep: StepId) {
    hasNavigatedRef.current = true;
    setShowPrivacy(false);
    setStep(nextStep);
  }

  useEffect(() => {
    if (!hasNavigatedRef.current) return;
    const heading = mainContentRef.current?.querySelector('h2');
    if (heading instanceof HTMLElement) {
      heading.setAttribute('tabindex', '-1');
      heading.focus();
    }
  }, [step, showPrivacy]);

  return (
    <>
      <PrivacyBanner
        onOpenPrivacy={() => {
          hasNavigatedRef.current = true;
          setShowPrivacy(true);
        }}
      />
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
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              flexWrap: 'wrap',
            }}
          >
            {isDemoMode && (
              <span
                style={{
                  fontSize: '0.8rem',
                  padding: '4px 10px',
                  borderRadius: '999px',
                  background: 'rgba(217, 119, 6, 0.14)',
                  border: '1px solid #d97706',
                  color: '#b45309',
                  fontWeight: 600,
                }}
              >
                {fr.demo.banner}
              </span>
            )}
            {showSimulatedBadge && (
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
                minHeight: '44px',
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

        {!showPrivacy && (
          <Stepper
            currentStep={step}
            canAccessColumns={canAccessColumns}
            canAccessStatuses={canAccessStatuses}
            canAccessSummary={hasReadyDatasets}
            onSelectStep={navigateTo}
          />
        )}

        {showSettings && !showPrivacy && (
          <div className="no-print" style={{ padding: '0 16px' }}>
            <SettingsPanel />
          </div>
        )}

        <div ref={mainContentRef}>
          <ErrorBoundary
            onReset={() => {
              dispatch({ type: 'RESET_ALL' });
              setShowPrivacy(false);
              setShowSettings(false);
              setStep('import');
            }}
          >
            {showPrivacy ? (
              <PrivacyScreen onBack={() => setShowPrivacy(false)} />
            ) : (
              <>
                {step === 'import' && (
                  <ImportScreen
                    onContinue={() => navigateTo('columns')}
                    onTryDemo={() => {
                      dispatch({
                        type: 'LOAD_DEMO',
                        payload: {
                          datasets: loadDemoDatasets(),
                          today: DEMO_TODAY,
                        },
                      });
                      navigateTo('summary');
                    }}
                  />
                )}

                {step === 'columns' && activeDataset && (
                  <ColumnMappingScreen
                    dataset={activeDataset}
                    onBack={() => navigateTo('import')}
                    onContinue={() => navigateTo('statuses')}
                  />
                )}

                {step === 'statuses' && activeDataset && (
                  <StatusMappingScreen
                    dataset={activeDataset}
                    onBack={() => navigateTo('columns')}
                    onContinue={() => navigateTo('summary')}
                    onReimport={() => {
                      dispatch({
                        type: 'REMOVE_DATASET',
                        payload: { id: activeDataset.id },
                      });
                      navigateTo('import');
                    }}
                  />
                )}

                {step === 'summary' && (
                  <SummaryScreen
                    onImportClick={() => navigateTo('import')}
                    onReportClick={() => navigateTo('report')}
                  />
                )}

                {step === 'report' && (
                  <ReportScreen onBack={() => navigateTo('summary')} />
                )}
              </>
            )}
          </ErrorBoundary>
        </div>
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
