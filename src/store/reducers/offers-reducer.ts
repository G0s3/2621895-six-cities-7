import { createReducer } from '@reduxjs/toolkit';
import { Offer, OfferDetail } from '../../types';
import {
  fetchOffersAction,
  fetchOfferByIdAction,
  fetchOfferNearbyAction,
  changeFavoriteOffersAction,
} from '../api-actions';
import { populatingOffersAction } from '../actions/action';

type OffersState = {
  offers: Offer[];
  isLoading: boolean;
  hasError: boolean;
  currentOffer: OfferDetail | null;
  nearbyOffers: Offer[];
  isOfferNotFound: boolean;
};

const initialState: OffersState = {
  offers: [],
  isLoading: false,
  hasError: false,
  currentOffer: null,
  nearbyOffers: [],
  isOfferNotFound: false,
};

export const offersReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(populatingOffersAction, (state, action) => {
      state.offers = action.payload;
    })
    .addCase(fetchOffersAction.pending, (state) => {
      state.isLoading = true;
      state.hasError = false;
    })
    .addCase(fetchOffersAction.fulfilled, (state, action) => {
      state.offers = action.payload;
      state.isLoading = false;
    })
    .addCase(fetchOffersAction.rejected, (state) => {
      state.isLoading = false;
      state.hasError = true;
    })
    .addCase(fetchOfferByIdAction.pending, (state) => {
      state.isOfferNotFound = false;
    })
    .addCase(fetchOfferByIdAction.fulfilled, (state, action) => {
      state.currentOffer = action.payload;
    })
    .addCase(fetchOfferByIdAction.rejected, (state) => {
      state.currentOffer = null;
      state.isOfferNotFound = true;
    })
    .addCase(fetchOfferNearbyAction.fulfilled, (state, action) => {
      state.nearbyOffers = action.payload;
    })
    .addCase(changeFavoriteOffersAction.fulfilled, (state, action) => {
      const updatedOffer = action.payload;
      const offerIndex = state.offers.findIndex(
        (offer) => offer.id === updatedOffer.id,
      );
      if (offerIndex !== -1) {
        state.offers[offerIndex] = updatedOffer;
      }
      const nearbyIndex = state.nearbyOffers.findIndex(
        (offer) => offer.id === updatedOffer.id,
      );
      if (nearbyIndex !== -1) {
        state.nearbyOffers[nearbyIndex] = updatedOffer;
      }
      if (state.currentOffer?.id === updatedOffer.id) {
        state.currentOffer.isFavorite = updatedOffer.isFavorite;
      }
    });
});
