import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Review } from './review';
import { makeMockReview } from '../../utils/mocks';

describe('Review', () => {
  it('renders user name', () => {
    const review = makeMockReview();
    render(<Review review={review} />);
    expect(screen.getByText(review.user.name)).toBeInTheDocument();
  });

  it('renders user avatar with correct src and alt', () => {
    const review = makeMockReview();
    render(<Review review={review} />);
    const avatar = screen.getByAltText('Reviews avatar');
    expect(avatar).toHaveAttribute('src', review.user.avatarUrl);
  });

  it('renders comment text', () => {
    const review = makeMockReview();
    render(<Review review={review} />);
    expect(screen.getByText(review.comment)).toBeInTheDocument();
  });

  it('renders time element with correct dateTime attribute', () => {
    const review = makeMockReview();
    const { container } = render(<Review review={review} />);
    const timeEl = container.querySelector('time');
    expect(timeEl).toBeInTheDocument();
    expect(timeEl).toHaveAttribute('dateTime', review.date.substring(0, 10));
  });

  it('renders rating span with correct width based on rounded rating', () => {
    const review = makeMockReview();
    const { container } = render(<Review review={review} />);
    const ratingSpan = container.querySelector('.reviews__stars span');
    expect(ratingSpan).toHaveStyle(`width: ${Math.round(review.rating) * 20}%`);
  });
});
