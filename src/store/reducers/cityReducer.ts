import { createReducer } from '@reduxjs/toolkit';
import { cityChangeAction } from '../actions/action';

type CityState = {
  activeCity: string;
};

const initialState: CityState = {
  activeCity: 'Paris',
};

export const cityReducer = createReducer(initialState, (builder) => {
  builder.addCase(cityChangeAction, (state, action) => {
    state.activeCity = action.payload;
  });
});
