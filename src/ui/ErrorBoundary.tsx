import { Component, type ErrorInfo, type ReactNode } from 'react';
import fr from '../i18n/fr';
import styles from './ErrorBoundary.module.css';

interface ErrorBoundaryProps {
  children: ReactNode;
  onReset: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // Erreur interceptée pour afficher un écran de secours en français
    void error;
    void info;
  }

  handleRestart = (): void => {
    this.setState({ hasError: false });
    this.props.onReset();
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <section className={styles.container} role="alert">
          <h2 className={styles.title}>{fr.errorBoundary.title}</h2>
          <p className={styles.description}>{fr.errorBoundary.description}</p>
          <button
            type="button"
            className={styles.button}
            onClick={this.handleRestart}
          >
            {fr.errorBoundary.restartButton}
          </button>
        </section>
      );
    }

    return this.props.children;
  }
}
