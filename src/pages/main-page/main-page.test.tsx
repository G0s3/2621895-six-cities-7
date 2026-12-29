import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import MainPage from './main-page';
import { rootReducer } from '../../store/reducers/root-reducer';
import { AuthorizationStatus } from '../../types';
import { makeMockOffer } from '../../utils/mocks';

vi.mock('../../components/map/map', () => ({
  Map: () => <div data-testid="map">Map</div>,
}));

vi.mock('../../components/offers-list/offers-list', () => ({
  OffersList: ({ offers }: { offers: unknown[] }) => (
    <div data-testid="offers-list">Offers: {offers.length}</div>
  ),
}));

const parisOffer = {
  ...makeMockOffer(),
  city: { name: 'Paris', location: { latitude: 48.85, longitude: 2.35, zoom: 12 } },
};

const renderMainPage = (offers = [parisOffer], activeCity = 'Paris') => {
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      city: { activeCity },
      offers: {
        offers,
        isLoading: false,
        hasError: false,
        currentOffer: null,
        nearbyOffers: [],
        isOfferNotFound: false,
      },
      user: { authorizationStatus: AuthorizationStatus.NoAuth, email: null },
      favorites: { favoriteOffers: [] },
    },
  });
  return render(
    <Provider store={store}>
      <MemoryRouter>
        <MainPage />
      </MemoryRouter>
    </Provider>,
  );
};

describe('MainPage', () => {
  it('renders MainEmpty when no offers for active city', () => {
    renderMainPage([], 'Paris');
    expect(screen.getByText('No places to stay available')).toBeInTheDocument();
    expect(screen.queryByTestId('offers-list')).not.toBeInTheDocument();
  });

  it('renders offers count when offers exist for the city', () => {
    renderMainPage([parisOffer], 'Paris');
    expect(screen.getByText(/1 place to stay in Paris/)).toBeInTheDocument();
  });

  it('renders OffersList when offers exist', () => {
    renderMainPage([parisOffer], 'Paris');
    expect(screen.getByTestId('offers-list')).toBeInTheDocument();
  });

  it('renders Map when offers exist', () => {
    renderMainPage([parisOffer], 'Paris');
    expect(screen.getByTestId('map')).toBeInTheDocument();
  });

  it('shows SortingOptions when sorting form is clicked', async () => {
    const { container } = renderMainPage([parisOffer], 'Paris');
    const sortingForm = container.querySelector('.places__sorting')!;
    await userEvent.click(sortingForm);
    expect(container.querySelector('.places__options')).toBeInTheDocument();
  });

  it('renders cities list', () => {
    renderMainPage([parisOffer], 'Paris');
    expect(screen.getByText('Paris')).toBeInTheDocument();
    expect(screen.getByText('Amsterdam')).toBeInTheDocument();
  });

  it('changes active city when a city link is clicked', async () => {
    const store = configureStore({
      reducer: rootReducer,
      preloadedState: {
        city: { activeCity: 'Paris' },
        offers: {
          offers: [parisOffer],
          isLoading: false,
          hasError: false,
          currentOffer: null,
          nearbyOffers: [],
          isOfferNotFound: false,
        },
        user: { authorizationStatus: AuthorizationStatus.NoAuth, email: null },
        favorites: { favoriteOffers: [] },
      },
    });
    render(
      <Provider store={store}>
        <MemoryRouter>
          <MainPage />
        </MemoryRouter>
      </Provider>,
    );
    await userEvent.click(screen.getByText('Amsterdam'));
    expect(store.getState().city.activeCity).toBe('Amsterdam');
  });
});
