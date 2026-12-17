import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect } from 'vitest';
import { vi } from 'vitest';
import { SortingOptions } from './sorting-options';

const OPTIONS = ['Popular', 'Price: low to high', 'Price: high to low', 'Top rated first'];

describe('SortingOptions', () => {
  it('renders all options', () => {
    render(<SortingOptions options={OPTIONS} activeFilter="Popular" onFilterChange={vi.fn()} />);
    OPTIONS.forEach((option) => {
      expect(screen.getByText(option)).toBeInTheDocument();
    });
  });

  it('renders correct number of list items', () => {
    render(<SortingOptions options={OPTIONS} activeFilter="Popular" onFilterChange={vi.fn()} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(OPTIONS.length);
  });

  it('marks the active option with active class', () => {
    render(<SortingOptions options={OPTIONS} activeFilter="Popular" onFilterChange={vi.fn()} />);
    expect(screen.getByText('Popular')).toHaveClass('places__option--active');
  });

  it('does not mark inactive options with active class', () => {
    render(<SortingOptions options={OPTIONS} activeFilter="Popular" onFilterChange={vi.fn()} />);
    expect(screen.getByText('Top rated first')).not.toHaveClass('places__option--active');
  });

  it('updates active class when activeFilter changes', () => {
    const { rerender } = render(
      <SortingOptions options={OPTIONS} activeFilter="Popular" onFilterChange={vi.fn()} />,
    );
    expect(screen.getByText('Popular')).toHaveClass('places__option--active');

    rerender(
      <SortingOptions options={OPTIONS} activeFilter="Top rated first" onFilterChange={vi.fn()} />,
    );
    expect(screen.getByText('Top rated first')).toHaveClass('places__option--active');
    expect(screen.getByText('Popular')).not.toHaveClass('places__option--active');
  });

  it('calls onFilterChange with the clicked option value', async () => {
    const handleFilterChange = vi.fn();
    render(<SortingOptions options={OPTIONS} activeFilter="Popular" onFilterChange={handleFilterChange} />);
    await userEvent.click(screen.getByText('Top rated first'));
    expect(handleFilterChange).toHaveBeenCalledWith('Top rated first');
  });

  it('calls onFilterChange with the correct value for each option', async () => {
    const handleFilterChange = vi.fn();
    render(<SortingOptions options={OPTIONS} activeFilter="Popular" onFilterChange={handleFilterChange} />);
    await userEvent.click(screen.getByText('Price: low to high'));
    expect(handleFilterChange).toHaveBeenCalledWith('Price: low to high');
  });
});
