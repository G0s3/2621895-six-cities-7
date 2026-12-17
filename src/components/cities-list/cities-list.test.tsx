import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect } from 'vitest';
import { vi } from 'vitest';
import { CitiesList } from './cities-list';
import { CITIES } from '../../constants/constants';

describe('CitiesList', () => {
  it('renders all cities', () => {
    render(<CitiesList cities={CITIES} activeCity="Paris" onCityChange={vi.fn()} />);
    CITIES.forEach((city) => {
      expect(screen.getByText(city)).toBeInTheDocument();
    });
  });

  it('renders correct number of list items', () => {
    render(<CitiesList cities={CITIES} activeCity="Paris" onCityChange={vi.fn()} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(CITIES.length);
  });

  it('marks the active city link with active class', () => {
    render(<CitiesList cities={CITIES} activeCity="Paris" onCityChange={vi.fn()} />);
    expect(screen.getByText('Paris').closest('a')).toHaveClass('tabs__item--active');
  });

  it('does not mark inactive city links with active class', () => {
    render(<CitiesList cities={CITIES} activeCity="Paris" onCityChange={vi.fn()} />);
    expect(screen.getByText('Amsterdam').closest('a')).not.toHaveClass('tabs__item--active');
  });

  it('updates active class when activeCity changes', () => {
    const { rerender } = render(
      <CitiesList cities={CITIES} activeCity="Paris" onCityChange={vi.fn()} />,
    );
    expect(screen.getByText('Paris').closest('a')).toHaveClass('tabs__item--active');

    rerender(<CitiesList cities={CITIES} activeCity="Amsterdam" onCityChange={vi.fn()} />);
    expect(screen.getByText('Amsterdam').closest('a')).toHaveClass('tabs__item--active');
    expect(screen.getByText('Paris').closest('a')).not.toHaveClass('tabs__item--active');
  });

  it('calls onCityChange with the city name when a city link is clicked', async () => {
    const handleCityChange = vi.fn();
    render(<CitiesList cities={CITIES} activeCity="Paris" onCityChange={handleCityChange} />);
    await userEvent.click(screen.getByText('Amsterdam'));
    expect(handleCityChange).toHaveBeenCalledWith('Amsterdam');
  });
});
