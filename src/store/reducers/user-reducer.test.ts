import { describe, it, expect } from 'vitest';
import faker from 'faker';
import { userReducer } from './user-reducer';
import { setAuthorizationStatusAction, setUserEmailAction } from '../actions/action';
import { fetchUserAuthorizationStatusAction, logoutAction } from '../api-actions';
import { AuthorizationStatus } from '../../types';

describe('userReducer', () => {
  it('should return initial state with Unknown status and null email', () => {
    expect(userReducer(undefined, { type: '' })).toEqual({
      authorizationStatus: AuthorizationStatus.Unknown,
      email: null,
    });
  });

  it('should set authorizationStatus on setAuthorizationStatusAction', () => {
    const state = userReducer(undefined, setAuthorizationStatusAction(AuthorizationStatus.Auth));
    expect(state.authorizationStatus).toBe(AuthorizationStatus.Auth);
  });

  it('should set authorizationStatus=Auth on fetchUserAuthorizationStatusAction.fulfilled', () => {
    const state = userReducer(
      undefined,
      { type: fetchUserAuthorizationStatusAction.fulfilled.type },
    );
    expect(state.authorizationStatus).toBe(AuthorizationStatus.Auth);
  });

  it('should set email on setUserEmailAction', () => {
    const email = faker.internet.email();
    const state = userReducer(undefined, setUserEmailAction(email));
    expect(state.email).toBe(email);
  });

  it('should set authorizationStatus=NoAuth and clear email on logoutAction.fulfilled', () => {
    const initial = {
      authorizationStatus: AuthorizationStatus.Auth,
      email: faker.internet.email(),
    };
    const state = userReducer(initial, { type: logoutAction.fulfilled.type });
    expect(state.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
    expect(state.email).toBeNull();
  });
});
