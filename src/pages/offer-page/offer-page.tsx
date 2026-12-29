import { useCallback, useEffect } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { OffersList } from '../../components/offers-list/offers-list';
import { ReviewsList } from '../../components/reviews-list/reviews-list';
import { Map } from '../../components/map/map';
import { AuthorizationStatus } from '../../types';
import { HeaderNav } from '../../components/header-nav/header-nav';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  changeFavoriteOffersAction,
  fetchCommentsAction,
  fetchOfferByIdAction,
  fetchOfferNearbyAction,
} from '../../store/api-actions';
import {
  selectAuthorizationStatus,
  selectComments,
  selectCurrentOffer,
  selectIsOfferNotFound,
  selectNearbyOffers,
} from '../../store/selectors';

const OfferPage = () => {
  const authorizationStatus = useAppSelector(selectAuthorizationStatus);
  const comments = useAppSelector(selectComments);
  const nearbyOffers = useAppSelector(selectNearbyOffers).slice(0, 3);
  const currentOffer = useAppSelector(selectCurrentOffer);
  const isOfferNotFound = useAppSelector(selectIsOfferNotFound);
  const navigate = useNavigate();

  const { id } = useParams();
  const { key: locationKey } = useLocation();
  const dispatch = useAppDispatch();

  const handleNearbyCardHover = useCallback(() => {}, []);

  useEffect(() => {
    if (id) {
      dispatch(fetchOfferByIdAction(id));
      dispatch(fetchOfferNearbyAction(id));
      dispatch(fetchCommentsAction(id));
    }
  }, [id, dispatch, locationKey]);

  if (isOfferNotFound) {
    return <Navigate to="/not-found" />;
  }

  if (!currentOffer) {
    return null;
  }

  return (
    <div className="page">
      <header className="header">
        <div className="container">
          <div className="header__wrapper">
            <div className="header__left">
              <Link className="header__logo-link" to="/">
                <img
                  className="header__logo"
                  src="img/logo.svg"
                  alt="6 cities logo"
                  width="81"
                  height="41"
                />
              </Link>
            </div>
            <HeaderNav
              userIsAuthorized={
                authorizationStatus === AuthorizationStatus.Auth
              }
            />
          </div>
        </div>
      </header>

      <main className="page__main page__main--offer">
        <section className="offer">
          <div className="offer__gallery-container container">
            <div className="offer__gallery">
              {currentOffer.images.slice(0, 6).map((image) => (
                <div key={image} className="offer__image-wrapper">
                  <img
                    className="offer__image"
                    src={image}
                    alt="Photo studio"
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="offer__container container">
            <div className="offer__wrapper">
              {currentOffer.isPremium && (
                <div className="offer__mark">
                  <span>Premium</span>
                </div>
              )}
              <div className="offer__name-wrapper">
                <h1 className="offer__name">{currentOffer.title}</h1>
                <button
                  className={`offer__bookmark-button button ${currentOffer.isFavorite ? 'offer__bookmark-button--active' : ''}`}
                  type="button"
                  onClick={() => {
                    if (authorizationStatus === AuthorizationStatus.Auth) {
                      dispatch(
                        changeFavoriteOffersAction({
                          offerId: currentOffer.id,
                          status: currentOffer.isFavorite ? 0 : 1,
                        }),
                      );
                    } else {
                      navigate('/login');
                    }
                  }}
                >
                  <svg className="offer__bookmark-icon" width="31" height="33">
                    <use href="#icon-bookmark"></use>
                  </svg>
                  <span className="visually-hidden">To bookmarks</span>
                </button>
              </div>
              <div className="offer__rating rating">
                <div className="offer__stars rating__stars">
                  <span
                    style={{
                      width: `${Math.round(currentOffer.rating) * 20}%`,
                    }}
                  >
                  </span>
                  <span className="visually-hidden">Rating</span>
                </div>
                <span className="offer__rating-value rating__value">
                  {currentOffer.rating}
                </span>
              </div>
              <ul className="offer__features">
                <li className="offer__feature offer__feature--entire">
                  {currentOffer.type.charAt(0).toUpperCase() + currentOffer.type.slice(1)}
                </li>
                <li className="offer__feature offer__feature--bedrooms">
                  {currentOffer.bedrooms} {currentOffer.bedrooms === 1 ? 'Bedroom' : 'Bedrooms'}
                </li>
                <li className="offer__feature offer__feature--adults">
                  Max {currentOffer.maxAdults} {currentOffer.maxAdults === 1 ? 'adult' : 'adults'}
                </li>
              </ul>
              <div className="offer__price">
                <b className="offer__price-value">&euro;{currentOffer.price}</b>
                <span className="offer__price-text">&nbsp;night</span>
              </div>
              <div className="offer__inside">
                <h2 className="offer__inside-title">What&apos;s inside</h2>
                <ul className="offer__inside-list">
                  {currentOffer.goods.map((good) => (
                    <li key={good} className="offer__inside-item">
                      {good}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="offer__host">
                <h2 className="offer__host-title">Meet the host</h2>
                <div className="offer__host-user user">
                  <div
                    className={`offer__avatar-wrapper ${currentOffer.host.isPro ? 'offer__avatar-wrapper--pro' : ''} user__avatar-wrapper`}
                  >
                    <img
                      className="offer__avatar user__avatar"
                      src={currentOffer.host.avatarUrl}
                      width="74"
                      height="74"
                      alt="Host avatar"
                    />
                  </div>
                  <span className="offer__user-name">
                    {currentOffer.host.name}
                  </span>
                  {currentOffer.host.isPro && (
                    <span className="offer__user-status">Pro</span>
                  )}
                </div>
                <div className="offer__description">
                  <p className="offer__text">{currentOffer.description}</p>
                </div>
              </div>
              <ReviewsList key={locationKey} reviews={comments} />
            </div>
          </div>
          {nearbyOffers[0] && (
            <Map
              city={nearbyOffers[0].city}
              offers={[...nearbyOffers, currentOffer]}
              selectedOfferId={currentOffer.id}
              className="offer__map map"
            />
          )}
        </section>
        <div className="container">
          <section className="near-places places">
            <h2 className="near-places__title">
              Other places in the neighbourhood
            </h2>
            <div className="near-places__list places__list">
              <OffersList
                offers={nearbyOffers}
                onCardHover={handleNearbyCardHover}
                variant="near-places"
              />
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default OfferPage;
