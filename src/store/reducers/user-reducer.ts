import { createReducer } from '@reduxjs/toolkit';
import { AuthorizationStatus } from '../../types';
import { setAuthorizationStatusAction, setUserEmailAction } from '../actions/action';
import { fetchUserAuthorizationStatusAction, logoutAction } from '../api-actions';

type UserState = {
  authorizationStatus: AuthorizationStatus;
  email: string | null;
};

const initialState: UserState = {
  authorizationStatus: AuthorizationStatus.Unknown,
  email: null,
};

export const userReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(setAuthorizationStatusAction, (state, action) => {
      state.authorizationStatus = action.payload;
    })
    .addCase(fetchUserAuthorizationStatusAction.fulfilled, (state) => {
      state.authorizationStatus = AuthorizationStatus.Auth;
    })
    .addCase(fetchUserAuthorizationStatusAction.rejected, (state) => {
      state.authorizationStatus = AuthorizationStatus.NoAuth;
    })
    .addCase(setUserEmailAction, (state, action) => {
      state.email = action.payload;
    })
    .addCase(logoutAction.fulfilled, (state) => {
      state.authorizationStatus = AuthorizationStatus.NoAuth;
      state.email = null;
    });
});
