import { screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { render } from '@testing-library/react';
import { ReviewsList } from './reviews-list';
import { rootReducer } from '../../store/reducers/root-reducer';
import { AuthorizationStatus } from '../../types';
import { makeMockReview } from '../../utils/mocks';

vi.mock('../comment-submission-form/comment-submission-form', () => ({
  CommentSubmissionForm: () => <div>Comment Form</div>,
}));

const renderReviewsList = (
  reviews: ReturnType<typeof makeMockReview>[],
  authorizationStatus: AuthorizationStatus,
) => {
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      user: { authorizationStatus, email: null },
    },
  });
  return render(
    <Provider store={store}>
      <MemoryRouter>
        <ReviewsList reviews={reviews} />
      </MemoryRouter>
    </Provider>,
  );
};

describe('ReviewsList', () => {
  it('renders correct number of reviews', () => {
    const reviews = [makeMockReview(), makeMockReview(), makeMockReview()];
    renderReviewsList(reviews, AuthorizationStatus.NoAuth);
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('shows CommentSubmissionForm when user is authorized', () => {
    renderReviewsList([], AuthorizationStatus.Auth);
    expect(screen.getByText('Comment Form')).toBeInTheDocument();
  });

  it('does not show CommentSubmissionForm when user is not authorized', () => {
    renderReviewsList([], AuthorizationStatus.NoAuth);
    expect(screen.queryByText('Comment Form')).not.toBeInTheDocument();
  });

  it('renders "Reviews" section heading', () => {
    renderReviewsList([], AuthorizationStatus.NoAuth);
    expect(screen.getByText(/Reviews/)).toBeInTheDocument();
  });
});
