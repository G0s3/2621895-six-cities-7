import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { render } from '@testing-library/react';
import { HeaderNav } from './header-nav';
import { rootReducer } from '../../store/reducers/root-reducer';
import { AuthorizationStatus } from '../../types';
import { makeMockOffer } from '../../utils/mocks';

vi.mock('../../store/api-actions', async () => {
  const actual = await vi.importActual<typeof import('../../store/api-actions')>('../../store/api-actions');
  return {
    ...actual,
    logoutAction: Object.assign(
      vi.fn(() => ({ type: '/six-cities/logout/fulfilled', unwrap: () => Promise.resolve() })),
      {
        pending: { type: '/six-cities/logout/pending' },
        fulfilled: { type: '/six-cities/logout/fulfilled' },
        rejected: { type: '/six-cities/logout/rejected' },
        typePrefix: '/six-cities/logout',
      },
    ),
  };
});

const renderHeaderNav = (
  userIsAuthorized: boolean,
  preloadedState?: Parameters<typeof configureStore>[0]['preloadedState'],
) => {
  const store = configureStore({ reducer: rootReducer, preloadedState });
  return render(
    <Provider store={store}>
      <MemoryRouter>
        <HeaderNav userIsAuthorized={userIsAuthorized} />
      </MemoryRouter>
    </Provider>,
  );
};

describe('HeaderNav', () => {
  beforeEach(async () => {
    const { logoutAction } = await import('../../store/api-actions');
    vi.mocked(logoutAction).mockClear();
  });

  it('renders "Sign in" link when user is not authorized', () => {
    renderHeaderNav(false);
    expect(screen.getByText('Sign in')).toBeInTheDocument();
    expect(screen.queryByText('Sign out')).not.toBeInTheDocument();
  });

  it('renders "Sign out" link when user is authorized', () => {
    renderHeaderNav(true, {
      user: { authorizationStatus: AuthorizationStatus.Auth, email: 'user@test.com' },
    });
    expect(screen.getByText('Sign out')).toBeInTheDocument();
    expect(screen.queryByText('Sign in')).not.toBeInTheDocument();
  });

  it('renders user email when authorized', () => {
    renderHeaderNav(true, {
      user: { authorizationStatus: AuthorizationStatus.Auth, email: 'user@test.com' },
    });
    expect(screen.getByText('user@test.com')).toBeInTheDocument();
  });

  it('renders favorites count from store', () => {
    const favorites = [makeMockOffer(), makeMockOffer()];
    renderHeaderNav(true, {
      user: { authorizationStatus: AuthorizationStatus.Auth, email: 'user@test.com' },
      favorites: { favoriteOffers: favorites },
    });
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('dispatches logoutAction when "Sign out" is clicked', async () => {
    const { logoutAction } = await import('../../store/api-actions');
    renderHeaderNav(true, {
      user: { authorizationStatus: AuthorizationStatus.Auth, email: 'user@test.com' },
    });
    await userEvent.click(screen.getByText('Sign out'));
    expect(vi.mocked(logoutAction)).toHaveBeenCalledTimes(1);
  });

  it('navigates to /favorites when favorites link is clicked', async () => {
    const store = configureStore({
      reducer: rootReducer,
      preloadedState: {
        user: { authorizationStatus: AuthorizationStatus.Auth, email: 'user@test.com' },
      },
    });
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route path="/" element={<HeaderNav userIsAuthorized />} />
            <Route path="/favorites" element={<div>Favorites Page</div>} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    );
    await userEvent.click(screen.getByText('user@test.com'));
    expect(screen.getByText('Favorites Page')).toBeInTheDocument();
  });
});
