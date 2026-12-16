import { describe, it, expect } from 'vitest';
import { commentsReducer } from './comments-reducer';
import { fetchCommentsAction, postCommentAction } from '../api-actions';
import { makeMockReview } from '../../utils/mocks';

describe('commentsReducer', () => {
  it('should return initial state with empty comments', () => {
    expect(commentsReducer(undefined, { type: '' })).toEqual({ comments: [] });
  });

  it('should set comments on fetchCommentsAction.fulfilled', () => {
    const comments = [makeMockReview(), makeMockReview()];
    const action = { type: fetchCommentsAction.fulfilled.type, payload: comments };
    const state = commentsReducer(undefined, action);
    expect(state.comments).toEqual(comments);
  });

  it('should replace previous comments on fetchCommentsAction.fulfilled', () => {
    const initial = { comments: [makeMockReview()] };
    const newComments = [makeMockReview(), makeMockReview()];
    const action = { type: fetchCommentsAction.fulfilled.type, payload: newComments };
    const state = commentsReducer(initial, action);
    expect(state.comments).toEqual(newComments);
  });

  it('should append comment on postCommentAction.fulfilled', () => {
    const existing = makeMockReview();
    const newComment = makeMockReview();
    const initial = { comments: [existing] };
    const action = { type: postCommentAction.fulfilled.type, payload: newComment };
    const state = commentsReducer(initial, action);
    expect(state.comments).toHaveLength(2);
    expect(state.comments[1]).toEqual(newComment);
  });
});
