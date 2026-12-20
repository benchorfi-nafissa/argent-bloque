import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';
import fr from './i18n/fr';

describe('App', () => {
  it('affiche le titre et le message de confidentialité', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: fr.appTitle })).toBeTruthy();

    expect(screen.getByText(fr.privacyNotice)).toBeTruthy();
  });
});
