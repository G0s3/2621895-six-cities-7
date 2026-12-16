import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { App } from './App';
import { rootReducer } from './store/reducers/root-reducer';
import { AuthorizationStatus } from './types';

vi.mock('./pages/main-page/main-page', () => ({
  default: () => <div>Main Page</div>,
}));
vi.mock('./pages/login-page/login-page', () => ({
  default: () => <div>Login Page</div>,
}));
vi.mock('./pages/favorites-page/favorites-page', () => ({
  default: () => <div>Favorites Page</div>,
}));
vi.mock('./pages/offer-page/offer-page', () => ({
  default: () => <div>Offer Page</div>,
}));

const createStore = (overrides: Parameters<typeof configureStore>[0]['preloadedState'] = {}) =>
  configureStore({
    reducer: rootReducer,
    preloadedState: overrides,
  });

const renderApp = (store = createStore()) =>
  render(
    <Provider store={store}>
      <App />
    </Provider>,
  );

describe('App routing', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
  });

  describe('route rendering', () => {
    it('renders MainPage at "/"', () => {
      renderApp();
      expect(screen.getByText('Main Page')).toBeInTheDocument();
    });

    it('renders LoginPage at "/login"', () => {
      window.history.pushState({}, '', '/login');
      renderApp();
      expect(screen.getByText('Login Page')).toBeInTheDocument();
    });

    it('renders OfferPage at "/offer/:id"', () => {
      window.history.pushState({}, '', '/offer/abc-123');
      renderApp();
      expect(screen.getByText('Offer Page')).toBeInTheDocument();
    });

    it('renders NotFoundPage for unknown route', () => {
      window.history.pushState({}, '', '/completely-unknown');
      renderApp();
      expect(screen.getByText('404')).toBeInTheDocument();
      expect(screen.getByText('Page not found')).toBeInTheDocument();
    });
  });

  describe('private route for /favorites', () => {
    it('renders FavoritesPage when user is authenticated', () => {
      window.history.pushState({}, '', '/favorites');
      renderApp(
        createStore({
          user: { authorizationStatus: AuthorizationStatus.Auth, email: 'test@test.com' },
        }),
      );
      expect(screen.getByText('Favorites Page')).toBeInTheDocument();
    });

    it('redirects to "/login" when user is not authenticated (NoAuth)', () => {
      window.history.pushState({}, '', '/favorites');
      renderApp(
        createStore({
          user: { authorizationStatus: AuthorizationStatus.NoAuth, email: null },
        }),
      );
      expect(screen.queryByText('Favorites Page')).not.toBeInTheDocument();
      expect(screen.getByText('Login Page')).toBeInTheDocument();
    });

    it('redirects to "/login" when auth status is Unknown', () => {
      window.history.pushState({}, '', '/favorites');
      renderApp(
        createStore({
          user: { authorizationStatus: AuthorizationStatus.Unknown, email: null },
        }),
      );
      expect(screen.queryByText('Favorites Page')).not.toBeInTheDocument();
      expect(screen.getByText('Login Page')).toBeInTheDocument();
    });
  });

  describe('loading and error states', () => {
    it('renders ErrorMessage instead of route when hasError is true', () => {
      renderApp(
        createStore({
          offers: {
            offers: [],
            isLoading: false,
            hasError: true,
            currentOffer: null,
            nearbyOffers: [],
            isOfferNotFound: false,
          },
        }),
      );
      expect(screen.getByText(/Не удалось загрузить данные/)).toBeInTheDocument();
      expect(screen.queryByText('Main Page')).not.toBeInTheDocument();
    });

    it('renders Spinner instead of route when isLoading is true', () => {
      const { container } = renderApp(
        createStore({
          offers: {
            offers: [],
            isLoading: true,
            hasError: false,
            currentOffer: null,
            nearbyOffers: [],
            isOfferNotFound: false,
          },
        }),
      );
      expect(screen.queryByText('Main Page')).not.toBeInTheDocument();
      expect(container.querySelectorAll('div')).toHaveLength(2);
    });
  });
});
