import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect } from 'vitest';
import { vi } from 'vitest';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import { CityCard } from './city-card';
import { makeMockOffer } from '../../utils/mocks';
import { renderWithProviders } from '../../utils/test-utils';
import { rootReducer } from '../../store/reducers/root-reducer';
import { AuthorizationStatus } from '../../types';

vi.mock('../../store/api-actions', async () => {
  const actual = await vi.importActual<
    typeof import('../../store/api-actions')
      >('../../store/api-actions');
  return {
    ...actual,
    changeFavoriteOffersAction: Object.assign(
      vi.fn((args) => () => Promise.resolve(args)),
      {
        pending: { type: '/six-cities/favorite/{offerId}/{status}/pending' },
        fulfilled: {
          type: '/six-cities/favorite/{offerId}/{status}/fulfilled',
        },
        rejected: { type: '/six-cities/favorite/{offerId}/{status}/rejected' },
        typePrefix: '/six-cities/favorite/{offerId}/{status}',
      },
    ),
  };
});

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
    expect(screen.getByAltText('Place image')).toHaveAttribute(
      'src',
      offer.previewImage,
    );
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
    const { container } = renderWithProviders(
      <CityCard offer={offer} onCardHover={vi.fn()} />,
    );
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
    const { container } = renderWithProviders(
      <CityCard offer={offer} onCardHover={vi.fn()} />,
    );
    expect(container.querySelector('.place-card__bookmark-button')).toHaveClass(
      'place-card__bookmark-button--active',
    );
  });

  it('renders bookmark button without active class when isFavorite is false', () => {
    const offer = { ...makeMockOffer(), isFavorite: false };
    const { container } = renderWithProviders(
      <CityCard offer={offer} onCardHover={vi.fn()} />,
    );
    expect(
      container.querySelector('.place-card__bookmark-button'),
    ).not.toHaveClass('place-card__bookmark-button--active');
  });

  it('calls onCardHover with offer id on mouseenter', async () => {
    const offer = makeMockOffer();
    const handleHover = vi.fn();
    const { container } = renderWithProviders(
      <CityCard offer={offer} onCardHover={handleHover} />,
    );
    await userEvent.hover(container.querySelector('article')!);
    expect(handleHover).toHaveBeenCalledWith(offer.id);
  });

  it('calls onCardHover with null on mouseleave', async () => {
    const offer = makeMockOffer();
    const handleHover = vi.fn();
    const { container } = renderWithProviders(
      <CityCard offer={offer} onCardHover={handleHover} />,
    );
    await userEvent.unhover(container.querySelector('article')!);
    expect(handleHover).toHaveBeenCalledWith(null);
  });

  it('dispatches changeFavoriteOffersAction on bookmark click when authorized', async () => {
    const { changeFavoriteOffersAction } =
      await import('../../store/api-actions');
    vi.mocked(changeFavoriteOffersAction).mockClear();

    const offer = { ...makeMockOffer(), isFavorite: false };
    const store = configureStore({
      reducer: rootReducer,
      preloadedState: {
        user: {
          authorizationStatus: AuthorizationStatus.Auth,
          email: 'user@test.com',
        },
      },
    });
    render(
      <Provider store={store}>
        <MemoryRouter>
          <CityCard offer={offer} onCardHover={vi.fn()} />
        </MemoryRouter>
      </Provider>,
    );

    await userEvent.click(
      screen.getByRole('button', { name: /To bookmarks/i }),
    );
    expect(vi.mocked(changeFavoriteOffersAction)).toHaveBeenCalledWith({
      offerId: offer.id,
      status: 1,
    });
  });

  it('redirects to /login on bookmark click when not authorized', async () => {
    const offer = { ...makeMockOffer(), isFavorite: false };
    const store = configureStore({
      reducer: rootReducer,
      preloadedState: {
        user: { authorizationStatus: AuthorizationStatus.NoAuth, email: null },
      },
    });
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route
              path="/"
              element={<CityCard offer={offer} onCardHover={vi.fn()} />}
            />
            <Route path="/login" element={<div>Login Page</div>} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    );

    await userEvent.click(
      screen.getByRole('button', { name: /To bookmarks/i }),
    );
    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });
});
