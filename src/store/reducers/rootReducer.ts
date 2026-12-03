import { combineReducers } from '@reduxjs/toolkit';
import { offersReducer } from './offersReducer';
import { userReducer } from './userReducer';
import { favoritesReducer } from './favoritesReducer';
import { commentsReducer } from './commentsReducer';
import { cityReducer } from './cityReducer';

export const rootReducer = combineReducers({
  city: cityReducer,
  offers: offersReducer,
  user: userReducer,
  favorites: favoritesReducer,
  comments: commentsReducer,
});
