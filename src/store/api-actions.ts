import { createAsyncThunk } from '@reduxjs/toolkit';
import type { AxiosInstance } from 'axios';
import {
  AuthData,
  AuthorizationStatus,
  OfferDetail,
  Offers,
  UserData,
  Review,
  Offer,
} from '../types';
import {
  setAuthorizationStatusAction,
  setUserEmailAction,
} from './actions/action';
import { saveToken, dropToken } from '../services/token';

// Offers
export const fetchOffersAction = createAsyncThunk<
  Offers,
  void,
  { extra: AxiosInstance }
>('/six-cities/offers', async (_arg, { extra: api }) => {
  const { data } = await api.get<Offers>('/offers');
  return data;
});

export const fetchOfferByIdAction = createAsyncThunk<
  OfferDetail,
  string,
  { extra: AxiosInstance }
>('/six-cities/offers/{offerId}', async (offerId, { extra: api }) => {
  const { data } = await api.get<OfferDetail>(`/offers/${offerId}`);
  return data;
});

export const fetchOfferNearbyAction = createAsyncThunk<
  Offers,
  string,
  { extra: AxiosInstance }
>('/six-cities/offers/{offerId}/nearby', async (offerId, { extra: api }) => {
  const { data } = await api.get<Offers>(`/offers/${offerId}/nearby`);
  return data;
});

// Comments
export const fetchCommentsAction = createAsyncThunk<
  Review[],
  string,
  { extra: AxiosInstance }
>('/six-cities/fetch-comments', async (offerId, { extra: api }) => {
  const { data } = await api.get<Review[]>(`/comments/${offerId}`);
  return data;
});

export const postCommentAction = createAsyncThunk<
  Review,
  { comment: string; rating: number; offerId: string },
  { extra: AxiosInstance }
>(
  '/six-cities/post-comment',
  async ({ comment, rating, offerId }, { extra: api }) => {
    const { data } = await api.post<Review>(`/comments/${offerId}`, {
      comment,
      rating,
    });

    return data;
  },
);

export const logoutAction = createAsyncThunk<
  void,
  void,
  { extra: AxiosInstance }
>('/six-cities/logout', async (_arg, { extra: api }) => {
  await api.delete('/logout');
  dropToken();
});

// Favorite
export const fetchFavoriteOffersAction = createAsyncThunk<
  Offers,
  void,
  { extra: AxiosInstance }
>('/six-cities/favorite', async (_arg, { extra: api }) => {
  const { data } = await api.get<Offers>('/favorite');
  return data;
});

export const changeFavoriteOffersAction = createAsyncThunk<
  Offer,
  { offerId: string; status: 0 | 1 },
  { extra: AxiosInstance }
>(
  '/six-cities/favorite/{offerId}/{status}',
  async ({ offerId, status }, { extra: api }) => {
    const { data } = await api.post<Offer>(`/favorite/${offerId}/${status}`);

    return data;
  },
);

// Authorization
export const fetchUserAuthorizationStatusAction = createAsyncThunk<
  UserData,
  void,
  { extra: AxiosInstance }
>('/six-cities/login', async (_arg, { extra: api, dispatch }) => {
  const { data } = await api.get<UserData>('/login');
  dispatch(setUserEmailAction(data.email));
  dispatch(fetchFavoriteOffersAction());
  return data;
});

export const loginAction = createAsyncThunk<
  void,
  AuthData,
  { extra: AxiosInstance }
>(
  '/six-cities/login',
  async ({ email, password }, { extra: api, dispatch }) => {
    const {
      data: { token, email: userEmail },
    } = await api.post<UserData>('/login', { email, password });
    saveToken(token);

    dispatch(setAuthorizationStatusAction(AuthorizationStatus.Auth));
    dispatch(setUserEmailAction(userEmail));
    dispatch(fetchFavoriteOffersAction());
  },
);
