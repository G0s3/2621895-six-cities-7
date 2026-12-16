import { describe, it, expect, beforeEach } from 'vitest';
import MockAdapter from 'axios-mock-adapter';
import axios from 'axios';
import { configureMockStore } from '@jedmao/redux-mock-store';
import thunk from 'redux-thunk';
import type { AnyAction } from '@reduxjs/toolkit';
import type { ThunkDispatch } from 'redux-thunk';
import type { AxiosInstance } from 'axios';
import {
  fetchOffersAction,
  fetchOfferByIdAction,
  fetchOfferNearbyAction,
  fetchCommentsAction,
  postCommentAction,
  fetchFavoriteOffersAction,
  changeFavoriteOffersAction,
  fetchUserAuthorizationStatusAction,
} from './api-actions';
import { setUserEmailAction } from './actions/action';
import { makeMockOffer, makeMockOfferDetail, makeMockReview } from '../utils/mocks';
import faker from 'faker';

type AppThunkDispatch = ThunkDispatch<Record<string, unknown>, AxiosInstance, AnyAction>;

describe('api-actions', () => {
  const mockAxios = axios.create();
  const mockAdapter = new MockAdapter(mockAxios);
  const createStore = () =>
    configureMockStore<Record<string, unknown>, AnyAction, AppThunkDispatch>([
      thunk.withExtraArgument(mockAxios),
    ])({});

  beforeEach(() => {
    mockAdapter.reset();
  });

  describe('fetchOffersAction', () => {
    it('should dispatch pending → fulfilled with offers on GET /offers success', async () => {
      const offers = [makeMockOffer(), makeMockOffer()];
      mockAdapter.onGet('/offers').reply(200, offers);

      const store = createStore();
      await store.dispatch(fetchOffersAction());

      const actions = store.getActions();
      expect(actions[0].type).toBe(fetchOffersAction.pending.type);
      expect(actions[1].type).toBe(fetchOffersAction.fulfilled.type);
      expect(actions[1].payload).toEqual(offers);
    });

    it('should dispatch pending → rejected on GET /offers failure', async () => {
      mockAdapter.onGet('/offers').reply(500);

      const store = createStore();
      await store.dispatch(fetchOffersAction());

      const actions = store.getActions();
      expect(actions[0].type).toBe(fetchOffersAction.pending.type);
      expect(actions[1].type).toBe(fetchOffersAction.rejected.type);
    });
  });

  describe('fetchOfferByIdAction', () => {
    it('should dispatch fulfilled with offer detail on GET /offers/:id success', async () => {
      const offer = makeMockOfferDetail();
      mockAdapter.onGet(`/offers/${offer.id}`).reply(200, offer);

      const store = createStore();
      await store.dispatch(fetchOfferByIdAction(offer.id));

      const actions = store.getActions();
      expect(actions[1].type).toBe(fetchOfferByIdAction.fulfilled.type);
      expect(actions[1].payload).toEqual(offer);
    });

    it('should dispatch rejected on GET /offers/:id failure', async () => {
      const id = faker.datatype.uuid();
      mockAdapter.onGet(`/offers/${id}`).reply(404);

      const store = createStore();
      await store.dispatch(fetchOfferByIdAction(id));

      const actions = store.getActions();
      expect(actions[1].type).toBe(fetchOfferByIdAction.rejected.type);
    });
  });

  describe('fetchOfferNearbyAction', () => {
    it('should dispatch fulfilled with nearby offers on GET /offers/:id/nearby success', async () => {
      const id = faker.datatype.uuid();
      const nearby = [makeMockOffer(), makeMockOffer()];
      mockAdapter.onGet(`/offers/${id}/nearby`).reply(200, nearby);

      const store = createStore();
      await store.dispatch(fetchOfferNearbyAction(id));

      const actions = store.getActions();
      expect(actions[1].type).toBe(fetchOfferNearbyAction.fulfilled.type);
      expect(actions[1].payload).toEqual(nearby);
    });

    it('should dispatch rejected on GET /offers/:id/nearby failure', async () => {
      const id = faker.datatype.uuid();
      mockAdapter.onGet(`/offers/${id}/nearby`).reply(500);

      const store = createStore();
      await store.dispatch(fetchOfferNearbyAction(id));

      const actions = store.getActions();
      expect(actions[1].type).toBe(fetchOfferNearbyAction.rejected.type);
    });
  });

  describe('fetchCommentsAction', () => {
    it('should dispatch fulfilled with comments on GET /comments/:id success', async () => {
      const id = faker.datatype.uuid();
      const comments = [makeMockReview(), makeMockReview()];
      mockAdapter.onGet(`/comments/${id}`).reply(200, comments);

      const store = createStore();
      await store.dispatch(fetchCommentsAction(id));

      const actions = store.getActions();
      expect(actions[1].type).toBe(fetchCommentsAction.fulfilled.type);
      expect(actions[1].payload).toEqual(comments);
    });

    it('should dispatch rejected on GET /comments/:id failure', async () => {
      const id = faker.datatype.uuid();
      mockAdapter.onGet(`/comments/${id}`).reply(500);

      const store = createStore();
      await store.dispatch(fetchCommentsAction(id));

      const actions = store.getActions();
      expect(actions[1].type).toBe(fetchCommentsAction.rejected.type);
    });
  });

  describe('postCommentAction', () => {
    it('should dispatch fulfilled with new review on POST /comments/:id success', async () => {
      const offerId = faker.datatype.uuid();
      const comment = faker.lorem.paragraph();
      const rating = faker.datatype.number({ min: 1, max: 5 });
      const review = makeMockReview();
      mockAdapter.onPost(`/comments/${offerId}`).reply(200, review);

      const store = createStore();
      await store.dispatch(postCommentAction({ comment, rating, offerId }));

      const actions = store.getActions();
      expect(actions[1].type).toBe(postCommentAction.fulfilled.type);
      expect(actions[1].payload).toEqual(review);
    });

    it('should dispatch rejected on POST /comments/:id failure', async () => {
      const offerId = faker.datatype.uuid();
      mockAdapter.onPost(`/comments/${offerId}`).reply(400);

      const store = createStore();
      await store.dispatch(postCommentAction({ comment: 'text', rating: 3, offerId }));

      const actions = store.getActions();
      expect(actions[1].type).toBe(postCommentAction.rejected.type);
    });
  });

  describe('fetchFavoriteOffersAction', () => {
    it('should dispatch fulfilled with favorite offers on GET /favorite success', async () => {
      const favorites = [makeMockOffer(), makeMockOffer()];
      mockAdapter.onGet('/favorite').reply(200, favorites);

      const store = createStore();
      await store.dispatch(fetchFavoriteOffersAction());

      const actions = store.getActions();
      expect(actions[1].type).toBe(fetchFavoriteOffersAction.fulfilled.type);
      expect(actions[1].payload).toEqual(favorites);
    });

    it('should dispatch rejected on GET /favorite failure', async () => {
      mockAdapter.onGet('/favorite').reply(401);

      const store = createStore();
      await store.dispatch(fetchFavoriteOffersAction());

      const actions = store.getActions();
      expect(actions[1].type).toBe(fetchFavoriteOffersAction.rejected.type);
    });
  });

  describe('changeFavoriteOffersAction', () => {
    it('should dispatch fulfilled with updated offer on POST /favorite/:id/:status success', async () => {
      const offer = { ...makeMockOffer(), isFavorite: true };
      const status = 1 as const;
      mockAdapter.onPost(`/favorite/${offer.id}/${status}`).reply(200, offer);

      const store = createStore();
      await store.dispatch(changeFavoriteOffersAction({ offerId: offer.id, status }));

      const actions = store.getActions();
      expect(actions[1].type).toBe(changeFavoriteOffersAction.fulfilled.type);
      expect(actions[1].payload).toEqual(offer);
    });

    it('should dispatch rejected on POST /favorite/:id/:status failure', async () => {
      const offerId = faker.datatype.uuid();
      const status = 0 as const;
      mockAdapter.onPost(`/favorite/${offerId}/${status}`).reply(500);

      const store = createStore();
      await store.dispatch(changeFavoriteOffersAction({ offerId, status }));

      const actions = store.getActions();
      expect(actions[1].type).toBe(changeFavoriteOffersAction.rejected.type);
    });
  });

  describe('fetchUserAuthorizationStatusAction', () => {
    it('should dispatch fulfilled and setUserEmailAction on GET /login success', async () => {
      const userData = { token: faker.datatype.uuid(), email: faker.internet.email() };
      mockAdapter.onGet('/login').reply(200, userData);
      mockAdapter.onGet('/favorite').reply(200, []);

      const store = createStore();
      await store.dispatch(fetchUserAuthorizationStatusAction());

      const actions = store.getActions();
      expect(actions.some((a) => a.type === fetchUserAuthorizationStatusAction.fulfilled.type)).toBe(true);
      expect(actions).toContainEqual(setUserEmailAction(userData.email));
    });

    it('should dispatch rejected on GET /login failure', async () => {
      mockAdapter.onGet('/login').reply(401);

      const store = createStore();
      await store.dispatch(fetchUserAuthorizationStatusAction());

      const actions = store.getActions();
      expect(actions.some((a) => a.type === fetchUserAuthorizationStatusAction.rejected.type)).toBe(true);
    });
  });
});
