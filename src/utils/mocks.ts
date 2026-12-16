import faker from 'faker';
import { Offer, OfferDetail, Review } from '../types';

const CITIES = ['Paris', 'Cologne', 'Brussels', 'Amsterdam', 'Hamburg', 'Dusseldorf'] as const;
const OFFER_TYPES = ['apartment', 'room', 'house', 'hotel'] as const;

export const makeMockOffer = (): Offer => ({
  id: faker.datatype.uuid(),
  title: faker.commerce.productName(),
  type: faker.random.arrayElement(OFFER_TYPES),
  price: faker.datatype.number({ min: 50, max: 1000 }),
  city: {
    name: faker.random.arrayElement(CITIES),
    location: {
      latitude: parseFloat(faker.address.latitude()),
      longitude: parseFloat(faker.address.longitude()),
      zoom: faker.datatype.number({ min: 10, max: 16 }),
    },
  },
  location: {
    latitude: parseFloat(faker.address.latitude()),
    longitude: parseFloat(faker.address.longitude()),
    zoom: faker.datatype.number({ min: 10, max: 16 }),
  },
  isFavorite: faker.datatype.boolean(),
  isPremium: faker.datatype.boolean(),
  rating: faker.datatype.number({ min: 1, max: 5 }),
  previewImage: faker.internet.url(),
});

export const makeMockOfferDetail = (): OfferDetail => ({
  ...makeMockOffer(),
  description: faker.lorem.paragraph(),
  images: [faker.internet.url(), faker.internet.url()],
  goods: [faker.commerce.productName(), faker.commerce.productName()],
  bedrooms: faker.datatype.number({ min: 1, max: 5 }),
  maxAdults: faker.datatype.number({ min: 1, max: 10 }),
  host: {
    name: faker.name.findName(),
    avatarUrl: faker.internet.avatar(),
    isPro: faker.datatype.boolean(),
  },
});

export const makeMockReview = (): Review => ({
  id: faker.datatype.uuid(),
  user: {
    name: faker.name.findName(),
    avatarUrl: faker.internet.avatar(),
    isPro: faker.datatype.boolean(),
  },
  rating: faker.datatype.number({ min: 1, max: 5 }),
  comment: faker.lorem.paragraph(),
  date: faker.date.past().toISOString(),
});
