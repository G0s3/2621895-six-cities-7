import { createSelector } from '@reduxjs/toolkit';
import { RootState } from '.';

// City
export const selectCity = (state: RootState) => state.city.activeCity;

// Offers
export const selectOffers = (state: RootState) => state.offers.offers;
export const selectIsLoading = (state: RootState) => state.offers.isLoading;
export const selectHasError = (state: RootState) => state.offers.hasError;
export const selectCurrentOffer = (state: RootState) => state.offers.currentOffer;
export const selectNearbyOffers = (state: RootState) => state.offers.nearbyOffers;
export const selectIsOfferNotFound = (state: RootState) => state.offers.isOfferNotFound;

// User
export const selectAuthorizationStatus = (state: RootState) => state.user.authorizationStatus;
export const selectEmail = (state: RootState) => state.user.email;

// Favorites
export const selectFavoriteOffers = (state: RootState) => state.favorites.favoriteOffers;

// Comments
export const selectComments = (state: RootState) => state.comments.comments;

// Computed
export const selectOffersByCity = createSelector(
  selectOffers,
  selectCity,
  (offers, city) => offers.filter((offer) => offer.city.name === city),
);
