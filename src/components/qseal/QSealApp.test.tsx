import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './QSealApp';

describe('QSEAL vault experience', () => {
  it('switches the interface to Chinese', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Switch language' }));
    expect(screen.getByRole('heading', { level: 1, name: /你的资产/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '创建你的金库' })).toBeInTheDocument();
  });

  it('generates a real identity and requires offline-backup confirmation', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Create your vault' }));
    fireEvent.click(screen.getByRole('button', { name: 'Generate recovery phrase' }));
    expect(await screen.findByText('SLH-DSA PUBLIC KEY')).toBeInTheDocument();
    const continueButton = screen.getByRole('button', { name: 'Continue to authorization' });
    expect(continueButton).toBeDisabled();
    fireEvent.click(screen.getByRole('checkbox'));
    await waitFor(() => expect(continueButton).toBeEnabled());
    fireEvent.click(continueButton);
    expect(screen.getByRole('button', { name: 'Sign authorization' })).toBeInTheDocument();
  });
});
