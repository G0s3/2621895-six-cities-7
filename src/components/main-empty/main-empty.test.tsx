import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { MainEmpty } from './main-empty';

describe('MainEmpty', () => {
  it('renders "No places to stay available" heading', () => {
    render(<MainEmpty activeCity="Paris" />);
    expect(screen.getByText('No places to stay available')).toBeInTheDocument();
  });

  it('renders activeCity in description', () => {
    render(<MainEmpty activeCity="Amsterdam" />);
    expect(screen.getByText(/Amsterdam/)).toBeInTheDocument();
  });

  it('shows the correct city when prop changes', () => {
    const { rerender } = render(<MainEmpty activeCity="Paris" />);
    expect(screen.getByText(/Paris/)).toBeInTheDocument();

    rerender(<MainEmpty activeCity="Cologne" />);
    expect(screen.getByText(/Cologne/)).toBeInTheDocument();
  });
});
