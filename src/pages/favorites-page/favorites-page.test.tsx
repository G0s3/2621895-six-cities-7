import { screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import FavoritesPage from './favorites-page';
import { rootReducer } from '../../store/reducers/root-reducer';
import { AuthorizationStatus } from '../../types';
import { makeMockOffer } from '../../utils/mocks';

vi.mock('../../store/api-actions', async () => {
  const actual = await vi.importActual<typeof import('../../store/api-actions')>('../../store/api-actions');
  return {
    ...actual,
    fetchFavoriteOffersAction: Object.assign(
      vi.fn(() => () => Promise.resolve()),
      {
        pending: { type: '/six-cities/favorite/pending' },
        fulfilled: { type: '/six-cities/favorite/fulfilled' },
        rejected: { type: '/six-cities/favorite/rejected' },
        typePrefix: '/six-cities/favorite',
      },
    ),
    logoutAction: Object.assign(
      vi.fn(() => ({ type: '/six-cities/logout/fulfilled' })),
      {
        pending: { type: '/six-cities/logout/pending' },
        fulfilled: { type: '/six-cities/logout/fulfilled' },
        rejected: { type: '/six-cities/logout/rejected' },
        typePrefix: '/six-cities/logout',
      },
    ),
  };
});

vi.mock('../../components/offers-list/offers-list', () => ({
  OffersList: ({ offers }: { offers: unknown[] }) => (
    <div data-testid="offers-list">Offers: {offers.length}</div>
  ),
}));

const parisOffer = { ...makeMockOffer(), city: { name: 'Paris', location: { latitude: 48.85, longitude: 2.35, zoom: 12 } } };
const amsterdamOffer = { ...makeMockOffer(), city: { name: 'Amsterdam', location: { latitude: 52.37, longitude: 4.9, zoom: 12 } } };

const renderFavoritesPage = (favorites = [parisOffer, amsterdamOffer]) => {
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      user: { authorizationStatus: AuthorizationStatus.Auth, email: 'user@test.com' },
      favorites: { favoriteOffers: favorites },
    },
  });
  return render(
    <Provider store={store}>
      <MemoryRouter>
        <FavoritesPage />
      </MemoryRouter>
    </Provider>,
  );
};

describe('FavoritesPage', () => {
  beforeEach(async () => {
    const { fetchFavoriteOffersAction } = await import('../../store/api-actions');
    vi.mocked(fetchFavoriteOffersAction).mockClear();
  });

  it('dispatches fetchFavoriteOffersAction on mount', async () => {
    const { fetchFavoriteOffersAction } = await import('../../store/api-actions');
    renderFavoritesPage();
    expect(vi.mocked(fetchFavoriteOffersAction)).toHaveBeenCalledTimes(1);
  });

  it('renders "Saved listing" heading', () => {
    renderFavoritesPage();
    expect(screen.getByText('Saved listing')).toBeInTheDocument();
  });

  it('renders offers grouped by city', () => {
    renderFavoritesPage();
    expect(screen.getByText('Paris')).toBeInTheDocument();
    expect(screen.getByText('Amsterdam')).toBeInTheDocument();
  });

  it('renders an OffersList for each city group', () => {
    renderFavoritesPage();
    expect(screen.getAllByTestId('offers-list')).toHaveLength(2);
  });

  it('renders footer with logo link', () => {
    renderFavoritesPage();
    expect(screen.getAllByRole('link', { name: /6 cities logo/i })).toHaveLength(2);
  });
});
