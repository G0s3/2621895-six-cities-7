import { combineReducers } from '@reduxjs/toolkit';
import { offersReducer } from './offers-reducer';
import { userReducer } from './user-reducer';
import { favoritesReducer } from './favorites-reducer';
import { commentsReducer } from './comments-reducer';
import { cityReducer } from './city-reducer';

export const rootReducer = combineReducers({
  city: cityReducer,
  offers: offersReducer,
  user: userReducer,
  favorites: favoritesReducer,
  comments: commentsReducer,
});
