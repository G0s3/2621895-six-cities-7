import { describe, it, expect } from 'vitest';
import { offersReducer } from './offers-reducer';
import {
  fetchOffersAction,
  fetchOfferByIdAction,
  fetchOfferNearbyAction,
  changeFavoriteOffersAction,
} from '../api-actions';
import { populatingOffersAction } from '../actions/action';
import { makeMockOffer, makeMockOfferDetail } from '../../utils/mocks';

const initialState = {
  offers: [],
  isLoading: false,
  hasError: false,
  currentOffer: null,
  nearbyOffers: [],
  isOfferNotFound: false,
};

describe('offersReducer', () => {
  it('should return correct initial state', () => {
    expect(offersReducer(undefined, { type: '' })).toEqual(initialState);
  });

  it('should set offers on populatingOffersAction', () => {
    const offers = [makeMockOffer(), makeMockOffer()];
    const state = offersReducer(undefined, populatingOffersAction(offers));
    expect(state.offers).toEqual(offers);
  });

  it('should set isLoading=true on fetchOffersAction.pending', () => {
    const state = offersReducer(undefined, { type: fetchOffersAction.pending.type });
    expect(state.isLoading).toBe(true);
  });

  it('should set offers and isLoading=false on fetchOffersAction.fulfilled', () => {
    const offers = [makeMockOffer(), makeMockOffer()];
    const state = offersReducer(
      { ...initialState, isLoading: true },
      { type: fetchOffersAction.fulfilled.type, payload: offers },
    );
    expect(state.offers).toEqual(offers);
    expect(state.isLoading).toBe(false);
  });

  it('should set isLoading=false and hasError=true on fetchOffersAction.rejected', () => {
    const state = offersReducer(
      { ...initialState, isLoading: true },
      { type: fetchOffersAction.rejected.type },
    );
    expect(state.isLoading).toBe(false);
    expect(state.hasError).toBe(true);
  });

  it('should set isOfferNotFound=false on fetchOfferByIdAction.pending', () => {
    const state = offersReducer(
      { ...initialState, isOfferNotFound: true },
      { type: fetchOfferByIdAction.pending.type },
    );
    expect(state.isOfferNotFound).toBe(false);
  });

  it('should set currentOffer on fetchOfferByIdAction.fulfilled', () => {
    const offer = makeMockOfferDetail();
    const state = offersReducer(
      undefined,
      { type: fetchOfferByIdAction.fulfilled.type, payload: offer },
    );
    expect(state.currentOffer).toEqual(offer);
  });

  it('should set currentOffer=null and isOfferNotFound=true on fetchOfferByIdAction.rejected', () => {
    const state = offersReducer(
      { ...initialState, currentOffer: makeMockOfferDetail() },
      { type: fetchOfferByIdAction.rejected.type },
    );
    expect(state.currentOffer).toBeNull();
    expect(state.isOfferNotFound).toBe(true);
  });

  it('should set nearbyOffers on fetchOfferNearbyAction.fulfilled', () => {
    const nearby = [makeMockOffer(), makeMockOffer()];
    const state = offersReducer(
      undefined,
      { type: fetchOfferNearbyAction.fulfilled.type, payload: nearby },
    );
    expect(state.nearbyOffers).toEqual(nearby);
  });

  it('should update offer in list on changeFavoriteOffersAction.fulfilled', () => {
    const offer = makeMockOffer();
    const updatedOffer = { ...offer, isFavorite: !offer.isFavorite };
    const state = offersReducer(
      { ...initialState, offers: [offer] },
      { type: changeFavoriteOffersAction.fulfilled.type, payload: updatedOffer },
    );
    expect(state.offers[0].isFavorite).toBe(updatedOffer.isFavorite);
  });

  it('should update currentOffer.isFavorite when id matches on changeFavoriteOffersAction.fulfilled', () => {
    const currentOffer = makeMockOfferDetail();
    const updatedOffer = { ...currentOffer, isFavorite: !currentOffer.isFavorite };
    const state = offersReducer(
      { ...initialState, currentOffer },
      { type: changeFavoriteOffersAction.fulfilled.type, payload: updatedOffer },
    );
    expect(state.currentOffer?.isFavorite).toBe(updatedOffer.isFavorite);
  });

  it('should not update currentOffer when id does not match on changeFavoriteOffersAction.fulfilled', () => {
    const currentOffer = makeMockOfferDetail();
    const unrelatedOffer = makeMockOffer();
    const state = offersReducer(
      { ...initialState, currentOffer },
      { type: changeFavoriteOffersAction.fulfilled.type, payload: unrelatedOffer },
    );
    expect(state.currentOffer?.isFavorite).toBe(currentOffer.isFavorite);
  });
});
