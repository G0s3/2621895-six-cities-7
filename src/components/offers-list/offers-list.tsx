import { memo } from 'react';
import { Offer } from '../../types';
import { CityCard } from '../city-card/city-card';

type OffersListProps = {
  offers: Offer[];
  onCardHover: (offerId: string | null) => void;
  variant?: 'cities' | 'favorites' | 'near-places';
};

export const OffersList = memo(
  ({ offers, onCardHover, variant }: OffersListProps) => (
    <>
      {offers.map((offer) => (
        <CityCard
          key={offer.id}
          offer={offer}
          onCardHover={onCardHover}
          variant={variant}
        />
      ))}
    </>
  ),
);

OffersList.displayName = 'OffersList';
