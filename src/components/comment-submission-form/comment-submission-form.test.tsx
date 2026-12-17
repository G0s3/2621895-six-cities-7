import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import { CommentSubmissionForm } from './comment-submission-form';
import { rootReducer } from '../../store/reducers/root-reducer';

vi.mock('../../store/api-actions', async () => {
  const actual = await vi.importActual<typeof import('../../store/api-actions')>('../../store/api-actions');
  return {
    ...actual,
    postCommentAction: Object.assign(
      vi.fn(() => ({
        type: '/six-cities/post-comment/fulfilled',
        payload: [],
        unwrap: () => Promise.resolve([]),
      })),
      {
        pending: { type: '/six-cities/post-comment/pending' },
        fulfilled: { type: '/six-cities/post-comment/fulfilled' },
        rejected: { type: '/six-cities/post-comment/rejected' },
        typePrefix: '/six-cities/post-comment',
      },
    ),
  };
});

const OFFER_ID = 'test-offer-id';

const renderForm = () => {
  const store = configureStore({ reducer: rootReducer });
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[`/offer/${OFFER_ID}`]}>
        <Routes>
          <Route path="/offer/:id" element={<CommentSubmissionForm />} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
};

const LONG_REVIEW = 'a'.repeat(50);

describe('CommentSubmissionForm', () => {
  beforeEach(async () => {
    const { postCommentAction } = await import('../../store/api-actions');
    vi.mocked(postCommentAction).mockClear();
    vi.mocked(postCommentAction).mockReturnValue({
      type: 'comments/postComment/fulfilled',
      payload: [],
      unwrap: () => Promise.resolve([]),
    } as ReturnType<ReturnType<typeof postCommentAction>>);
  });

  it('renders the form with textarea and submit button', () => {
    renderForm();
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /submit/i })).toBeInTheDocument();
  });

  it('submit button is disabled when form is empty', () => {
    renderForm();
    expect(screen.getByRole('button', { name: /submit/i })).toBeDisabled();
  });

  it('submit button is disabled when only rating is selected', async () => {
    renderForm();
    await userEvent.click(screen.getByTitle('perfect'));
    expect(screen.getByRole('button', { name: /submit/i })).toBeDisabled();
  });

  it('submit button is disabled when only review text is entered (no rating)', async () => {
    renderForm();
    await userEvent.type(screen.getByRole('textbox'), LONG_REVIEW);
    expect(screen.getByRole('button', { name: /submit/i })).toBeDisabled();
  });

  it('submit button is enabled when rating and valid review text are provided', async () => {
    renderForm();
    await userEvent.click(screen.getByTitle('perfect'));
    await userEvent.type(screen.getByRole('textbox'), LONG_REVIEW);
    expect(screen.getByRole('button', { name: /submit/i })).not.toBeDisabled();
  });

  it('rating radio input becomes checked when selected', async () => {
    renderForm();
    const radio = screen.getByDisplayValue('5');
    await userEvent.click(radio);
    expect(radio).toBeChecked();
  });

  it('calls postCommentAction on form submit', async () => {
    const { postCommentAction } = await import('../../store/api-actions');
    renderForm();
    await userEvent.click(screen.getByTitle('perfect'));
    await userEvent.type(screen.getByRole('textbox'), LONG_REVIEW);
    await userEvent.click(screen.getByRole('button', { name: /submit/i }));
    expect(vi.mocked(postCommentAction)).toHaveBeenCalledWith({
      comment: LONG_REVIEW,
      rating: 5,
      offerId: OFFER_ID,
    });
  });

  it('shows error message when form submission fails', async () => {
    const { postCommentAction } = await import('../../store/api-actions');
    vi.mocked(postCommentAction).mockReturnValue({
      type: 'comments/postComment/rejected',
      unwrap: () => Promise.reject(new Error('failed')),
    } as ReturnType<ReturnType<typeof postCommentAction>>);

    renderForm();
    await userEvent.click(screen.getByTitle('perfect'));
    await userEvent.type(screen.getByRole('textbox'), LONG_REVIEW);
    await userEvent.click(screen.getByRole('button', { name: /submit/i }));

    expect(await screen.findByText(/failed to submit review/i)).toBeInTheDocument();
  });
});
