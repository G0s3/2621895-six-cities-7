import { createReducer } from '@reduxjs/toolkit';
import { Review } from '../../types';
import { fetchCommentsAction, postCommentAction } from '../api-actions';

type CommentsState = {
  comments: Review[];
};

const initialState: CommentsState = {
  comments: [],
};

export const commentsReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(fetchCommentsAction.fulfilled, (state, action) => {
      state.comments = action.payload;
    })
    .addCase(postCommentAction.fulfilled, (state, action) => {
      state.comments.push(action.payload);
    });
});
