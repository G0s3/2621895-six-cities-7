import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { vi } from 'vitest';
import { CityCard } from './сity-сard';
import { makeMockOffer } from '../../utils/mocks';
import { renderWithProviders } from '../../utils/test-utils';

describe('CityCard', () => {
  it('renders offer title', () => {
    const offer = makeMockOffer();
    renderWithProviders(<CityCard offer={offer} onCardHover={vi.fn()} />);
    expect(screen.getByText(offer.title)).toBeInTheDocument();
  });

  it('renders offer price', () => {
    const offer = makeMockOffer();
    renderWithProviders(<CityCard offer={offer} onCardHover={vi.fn()} />);
    expect(screen.getByText(`€${offer.price}`)).toBeInTheDocument();
  });

  it('renders offer type', () => {
    const offer = makeMockOffer();
    renderWithProviders(<CityCard offer={offer} onCardHover={vi.fn()} />);
    expect(screen.getByText(offer.type)).toBeInTheDocument();
  });

  it('renders preview image with correct src', () => {
    const offer = makeMockOffer();
    renderWithProviders(<CityCard offer={offer} onCardHover={vi.fn()} />);
    expect(screen.getByAltText('Place image')).toHaveAttribute('src', offer.previewImage);
  });

  it('shows Premium badge when isPremium is true', () => {
    const offer = { ...makeMockOffer(), isPremium: true };
    renderWithProviders(<CityCard offer={offer} onCardHover={vi.fn()} />);
    expect(screen.getByText('Premium')).toBeInTheDocument();
  });

  it('does not show Premium badge when isPremium is false', () => {
    const offer = { ...makeMockOffer(), isPremium: false };
    renderWithProviders(<CityCard offer={offer} onCardHover={vi.fn()} />);
    expect(screen.queryByText('Premium')).not.toBeInTheDocument();
  });

  it('renders with default "cities" variant class on article', () => {
    const offer = makeMockOffer();
    const { container } = renderWithProviders(<CityCard offer={offer} onCardHover={vi.fn()} />);
    expect(container.querySelector('article')).toHaveClass('cities__card');
  });

  it('renders with "favorites" variant class on article', () => {
    const offer = makeMockOffer();
    const { container } = renderWithProviders(
      <CityCard offer={offer} onCardHover={vi.fn()} variant="favorites" />,
    );
    expect(container.querySelector('article')).toHaveClass('favorites__card');
  });

  it('renders bookmark button with active class when isFavorite is true', () => {
    const offer = { ...makeMockOffer(), isFavorite: true };
    const { container } = renderWithProviders(<CityCard offer={offer} onCardHover={vi.fn()} />);
    expect(container.querySelector('.place-card__bookmark-button')).toHaveClass(
      'place-card__bookmark-button--active',
    );
  });

  it('renders bookmark button without active class when isFavorite is false', () => {
    const offer = { ...makeMockOffer(), isFavorite: false };
    const { container } = renderWithProviders(<CityCard offer={offer} onCardHover={vi.fn()} />);
    expect(container.querySelector('.place-card__bookmark-button')).not.toHaveClass(
      'place-card__bookmark-button--active',
    );
  });
});
