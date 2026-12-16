import { render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Spinner } from './spinner';

describe('Spinner', () => {
  it('renders two nested divs', () => {
    const { container } = render(<Spinner />);
    const divs = container.querySelectorAll('div');
    expect(divs).toHaveLength(2);
  });

  it('renders without crashing', () => {
    const { container } = render(<Spinner />);
    expect(container.firstChild).toBeInTheDocument();
  });
});
