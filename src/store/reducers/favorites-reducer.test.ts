import { describe, it, expect } from 'vitest';
import { favoritesReducer } from './favorites-reducer';
import { fetchFavoriteOffersAction, changeFavoriteOffersAction, logoutAction } from '../api-actions';
import { makeMockOffer } from '../../utils/mocks';

describe('favoritesReducer', () => {
  it('should return initial state with empty favoriteOffers', () => {
    expect(favoritesReducer(undefined, { type: '' })).toEqual({ favoriteOffers: [] });
  });

  it('should set favoriteOffers on fetchFavoriteOffersAction.fulfilled', () => {
    const offers = [makeMockOffer(), makeMockOffer()];
    const action = { type: fetchFavoriteOffersAction.fulfilled.type, payload: offers };
    const state = favoritesReducer(undefined, action);
    expect(state.favoriteOffers).toEqual(offers);
  });

  it('should add offer to favoriteOffers when isFavorite=true on changeFavoriteOffersAction.fulfilled', () => {
    const offer = { ...makeMockOffer(), isFavorite: true };
    const action = { type: changeFavoriteOffersAction.fulfilled.type, payload: offer };
    const state = favoritesReducer(undefined, action);
    expect(state.favoriteOffers).toHaveLength(1);
    expect(state.favoriteOffers[0]).toEqual(offer);
  });

  it('should remove offer from favoriteOffers when isFavorite=false on changeFavoriteOffersAction.fulfilled', () => {
    const offer = makeMockOffer();
    const initial = { favoriteOffers: [{ ...offer, isFavorite: true }] };
    const updatedOffer = { ...offer, isFavorite: false };
    const action = { type: changeFavoriteOffersAction.fulfilled.type, payload: updatedOffer };
    const state = favoritesReducer(initial, action);
    expect(state.favoriteOffers).toHaveLength(0);
  });

  it('should not remove other offers when removing one on changeFavoriteOffersAction.fulfilled', () => {
    const offerToRemove = makeMockOffer();
    const otherOffer = makeMockOffer();
    const initial = {
      favoriteOffers: [
        { ...offerToRemove, isFavorite: true },
        { ...otherOffer, isFavorite: true },
      ],
    };
    const action = {
      type: changeFavoriteOffersAction.fulfilled.type,
      payload: { ...offerToRemove, isFavorite: false },
    };
    const state = favoritesReducer(initial, action);
    expect(state.favoriteOffers).toHaveLength(1);
    expect(state.favoriteOffers[0].id).toBe(otherOffer.id);
  });

  it('should clear favoriteOffers on logoutAction.fulfilled', () => {
    const initial = { favoriteOffers: [makeMockOffer(), makeMockOffer()] };
    const action = { type: logoutAction.fulfilled.type };
    const state = favoritesReducer(initial, action);
    expect(state.favoriteOffers).toEqual([]);
  });
});
