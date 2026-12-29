import { screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { vi } from 'vitest';
import { OffersList } from './offers-list';
import { makeMockOffer } from '../../utils/mocks';
import { renderWithProviders } from '../../utils/test-utils';

describe('OffersList', () => {
  it('renders correct number of offer cards', () => {
    const offers = [makeMockOffer(), makeMockOffer(), makeMockOffer()];
    renderWithProviders(<OffersList offers={offers} onCardHover={vi.fn()} />);
    expect(screen.getAllByRole('article')).toHaveLength(offers.length);
  });

  it('renders nothing when offers list is empty', () => {
    const { container } = renderWithProviders(
      <OffersList offers={[]} onCardHover={vi.fn()} />,
    );
    expect(container.querySelectorAll('article')).toHaveLength(0);
  });

  it('passes variant to each card', () => {
    const offers = [makeMockOffer(), makeMockOffer()];
    const { container } = renderWithProviders(
      <OffersList offers={offers} onCardHover={vi.fn()} variant="favorites" />,
    );
    const articles = container.querySelectorAll('article');
    articles.forEach((article) => {
      expect(article).toHaveClass('favorites__card');
    });
  });
});
