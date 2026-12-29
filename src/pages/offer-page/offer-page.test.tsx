import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import OfferPage from './offer-page';
import { rootReducer } from '../../store/reducers/root-reducer';
import { AuthorizationStatus } from '../../types';
import { makeMockOfferDetail, makeMockOffer } from '../../utils/mocks';

vi.mock('../../store/api-actions', async () => {
  const actual = await vi.importActual<typeof import('../../store/api-actions')>('../../store/api-actions');
  return {
    ...actual,
    fetchOfferByIdAction: Object.assign(
      vi.fn(() => () => Promise.resolve()),
      {
        pending: { type: '/six-cities/offers/{offerId}/pending' },
        fulfilled: { type: '/six-cities/offers/{offerId}/fulfilled' },
        rejected: { type: '/six-cities/offers/{offerId}/rejected' },
        typePrefix: '/six-cities/offers/{offerId}',
      },
    ),
    fetchOfferNearbyAction: Object.assign(
      vi.fn(() => () => Promise.resolve()),
      {
        pending: { type: '/six-cities/offers/{offerId}/nearby/pending' },
        fulfilled: { type: '/six-cities/offers/{offerId}/nearby/fulfilled' },
        rejected: { type: '/six-cities/offers/{offerId}/nearby/rejected' },
        typePrefix: '/six-cities/offers/{offerId}/nearby',
      },
    ),
    fetchCommentsAction: Object.assign(
      vi.fn(() => () => Promise.resolve()),
      {
        pending: { type: '/six-cities/fetch-comments/pending' },
        fulfilled: { type: '/six-cities/fetch-comments/fulfilled' },
        rejected: { type: '/six-cities/fetch-comments/rejected' },
        typePrefix: '/six-cities/fetch-comments',
      },
    ),
    changeFavoriteOffersAction: Object.assign(
      vi.fn(() => () => Promise.resolve()),
      {
        pending: { type: '/six-cities/favorite/{offerId}/{status}/pending' },
        fulfilled: { type: '/six-cities/favorite/{offerId}/{status}/fulfilled' },
        rejected: { type: '/six-cities/favorite/{offerId}/{status}/rejected' },
        typePrefix: '/six-cities/favorite/{offerId}/{status}',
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

vi.mock('../../components/map/map', () => ({
  Map: () => <div data-testid="map">Map</div>,
}));

vi.mock('../../components/reviews-list/reviews-list', () => ({
  ReviewsList: () => <div data-testid="reviews-list">Reviews</div>,
}));

vi.mock('../../components/offers-list/offers-list', () => ({
  OffersList: () => <div data-testid="nearby-offers">Nearby</div>,
}));

const OFFER_ID = 'test-offer-id';
const mockCurrentOffer = { ...makeMockOfferDetail(), id: OFFER_ID };
const mockNearbyOffer = makeMockOffer();

const renderOfferPage = (preloadedState?: Parameters<typeof configureStore>[0]['preloadedState']) => {
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      user: { authorizationStatus: AuthorizationStatus.Auth, email: 'user@test.com' },
      offers: {
        offers: [],
        isLoading: false,
        hasError: false,
        currentOffer: mockCurrentOffer,
        nearbyOffers: [mockNearbyOffer],
        isOfferNotFound: false,
      },
      favorites: { favoriteOffers: [] },
      comments: { comments: [] },
      ...preloadedState,
    },
  });
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[`/offer/${OFFER_ID}`]}>
        <Routes>
          <Route path="/offer/:id" element={<OfferPage />} />
          <Route path="/not-found" element={<div>Not Found Page</div>} />
          <Route path="/login" element={<div>Login Page</div>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
};

const renderOfferPageWithOffer = (offer: ReturnType<typeof makeMockOfferDetail>) => {
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      user: { authorizationStatus: AuthorizationStatus.Auth, email: 'user@test.com' },
      offers: {
        offers: [],
        isLoading: false,
        hasError: false,
        currentOffer: offer,
        nearbyOffers: [],
        isOfferNotFound: false,
      },
      favorites: { favoriteOffers: [] },
      comments: { comments: [] },
    },
  });
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[`/offer/${offer.id}`]}>
        <Routes>
          <Route path="/offer/:id" element={<OfferPage />} />
          <Route path="/not-found" element={<div>Not Found Page</div>} />
          <Route path="/login" element={<div>Login Page</div>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
};

describe('OfferPage', () => {
  beforeEach(async () => {
    const { fetchOfferByIdAction, fetchOfferNearbyAction, fetchCommentsAction, changeFavoriteOffersAction } =
      await import('../../store/api-actions');
    vi.mocked(fetchOfferByIdAction).mockClear();
    vi.mocked(fetchOfferNearbyAction).mockClear();
    vi.mocked(fetchCommentsAction).mockClear();
    vi.mocked(changeFavoriteOffersAction).mockClear();
  });

  it('dispatches fetch actions on mount', async () => {
    const { fetchOfferByIdAction, fetchOfferNearbyAction, fetchCommentsAction } = await import('../../store/api-actions');
    renderOfferPage();
    expect(vi.mocked(fetchOfferByIdAction)).toHaveBeenCalledWith(OFFER_ID);
    expect(vi.mocked(fetchOfferNearbyAction)).toHaveBeenCalledWith(OFFER_ID);
    expect(vi.mocked(fetchCommentsAction)).toHaveBeenCalledWith(OFFER_ID);
  });

  it('renders offer title when offer is loaded', () => {
    renderOfferPage();
    expect(screen.getByText(mockCurrentOffer.title)).toBeInTheDocument();
  });

  it('renders null (nothing) when currentOffer is null', () => {
    const { container } = renderOfferPage({
      offers: {
        offers: [],
        isLoading: false,
        hasError: false,
        currentOffer: null,
        nearbyOffers: [],
        isOfferNotFound: false,
      },
    });
    expect(container.firstChild).toBeNull();
  });

  it('redirects to /not-found when isOfferNotFound is true', () => {
    renderOfferPage({
      offers: {
        offers: [],
        isLoading: false,
        hasError: false,
        currentOffer: null,
        nearbyOffers: [],
        isOfferNotFound: true,
      },
    });
    expect(screen.getByText('Not Found Page')).toBeInTheDocument();
  });

  it('dispatches changeFavoriteOffersAction on bookmark click when authorized', async () => {
    const { changeFavoriteOffersAction } = await import('../../store/api-actions');
    renderOfferPage();
    await userEvent.click(screen.getByRole('button', { name: /To bookmarks/i }));
    expect(vi.mocked(changeFavoriteOffersAction)).toHaveBeenCalledTimes(1);
  });

  it('redirects to /login on bookmark click when not authorized', async () => {
    renderOfferPage({
      user: { authorizationStatus: AuthorizationStatus.NoAuth, email: null },
    });
    await userEvent.click(screen.getByRole('button', { name: /To bookmarks/i }));
    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('renders at most 6 images', () => {
    const offer = {
      ...makeMockOfferDetail(),
      id: OFFER_ID,
      images: Array.from({ length: 10 }, (_, i) => `https://example.com/img${i}.jpg`),
    };
    renderOfferPageWithOffer(offer);
    expect(document.querySelectorAll('.offer__image')).toHaveLength(6);
  });

  it('capitalizes offer type', () => {
    const offer = { ...makeMockOfferDetail(), id: OFFER_ID, type: 'apartment' as const };
    renderOfferPageWithOffer(offer);
    expect(screen.getByText('Apartment')).toBeInTheDocument();
  });

  it('renders "Bedroom" (singular) when bedrooms === 1', () => {
    const offer = { ...makeMockOfferDetail(), id: OFFER_ID, bedrooms: 1 };
    renderOfferPageWithOffer(offer);
    expect(screen.getByText('1 Bedroom')).toBeInTheDocument();
  });

  it('renders "Bedrooms" (plural) when bedrooms > 1', () => {
    const offer = { ...makeMockOfferDetail(), id: OFFER_ID, bedrooms: 3 };
    renderOfferPageWithOffer(offer);
    expect(screen.getByText('3 Bedrooms')).toBeInTheDocument();
  });

  it('renders "adult" (singular) when maxAdults === 1', () => {
    const offer = { ...makeMockOfferDetail(), id: OFFER_ID, maxAdults: 1 };
    renderOfferPageWithOffer(offer);
    expect(screen.getByText('Max 1 adult')).toBeInTheDocument();
  });

  it('renders "adults" (plural) when maxAdults > 1', () => {
    const offer = { ...makeMockOfferDetail(), id: OFFER_ID, maxAdults: 4 };
    renderOfferPageWithOffer(offer);
    expect(screen.getByText('Max 4 adults')).toBeInTheDocument();
  });
});
