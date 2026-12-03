import { createReducer } from '@reduxjs/toolkit';
import { Offer } from '../../types';
import { fetchFavoriteOffersAction, changeFavoriteOffersAction, logoutAction } from '../api-actions';

type FavoritesState = {
  favoriteOffers: Offer[];
};

const initialState: FavoritesState = {
  favoriteOffers: [],
};

export const favoritesReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(fetchFavoriteOffersAction.fulfilled, (state, action) => {
      state.favoriteOffers = action.payload;
    })
    .addCase(changeFavoriteOffersAction.fulfilled, (state, action) => {
      const updatedOffer = action.payload;
      if (updatedOffer.isFavorite) {
        state.favoriteOffers.push(updatedOffer);
      } else {
        state.favoriteOffers = state.favoriteOffers.filter(
          (offer) => offer.id !== updatedOffer.id,
        );
      }
    })
    .addCase(logoutAction.fulfilled, (state) => {
      state.favoriteOffers = [];
    });
});
