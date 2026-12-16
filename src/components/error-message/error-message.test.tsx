import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { ErrorMessage } from './error-message';

describe('ErrorMessage', () => {
  it('renders error text', () => {
    render(<ErrorMessage />);
    expect(screen.getByText(/Не удалось загрузить данные/)).toBeInTheDocument();
  });

  it('renders server unavailable message', () => {
    render(<ErrorMessage />);
    expect(screen.getByText(/Сервер недоступен/)).toBeInTheDocument();
  });
});
