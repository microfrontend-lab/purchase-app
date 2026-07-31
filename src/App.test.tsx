import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App', () => {
  it('renders the first wizard step and the step nav on mount', () => {
    render(<App basename="/" />);

    expect(screen.getByRole('heading', { name: 'Personal Info' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Purchase steps' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Select Plan/ })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('e.g. Stephen King')).toBeInTheDocument();
  });
});
