import { memo } from 'react';
import { useAppSelector } from '../../store/hooks';
import { AuthorizationStatus, Review as ReviewType } from '../../types';
import { Review } from '../review/review';
import { CommentSubmissionForm } from '../comment-submission-form/comment-submission-form';
import { selectAuthorizationStatus } from '../../store/selectors';

type ReviewsListProps = {
  reviews: ReviewType[];
};

export const ReviewsList = memo(({ reviews }: ReviewsListProps) => {
  const authorizationStatus = useAppSelector(selectAuthorizationStatus);

  const sortedReviews = [...reviews]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 10);

  return (
    <section className="offer__reviews reviews">
      <h2 className="reviews__title">
        Reviews &middot;{' '}
        <span className="reviews__amount">{reviews.length}</span>
      </h2>
      <ul className="reviews__list">
        {sortedReviews.map((review) => (
          <Review key={review.id} review={review} />
        ))}
      </ul>
      {authorizationStatus === AuthorizationStatus.Auth && (
        <CommentSubmissionForm />
      )}
    </section>
  );
});

ReviewsList.displayName = 'ReviewsList';
