import { render } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Map } from './map';
import { makeMockOffer } from '../../utils/mocks';

vi.mock('leaflet', () => ({
  default: {
    map: vi.fn(() => ({ remove: vi.fn(), addLayer: vi.fn() })),
    tileLayer: vi.fn(() => ({ addTo: vi.fn() })),
    layerGroup: vi.fn(() => ({
      addTo: vi.fn().mockReturnValue({ clearLayers: vi.fn() }),
    })),
    marker: vi.fn(() => ({ addTo: vi.fn() })),
    icon: vi.fn(() => ({})),
  },
}));

vi.mock('leaflet/dist/leaflet.css', () => ({}));

const mockOffer = makeMockOffer();

describe('Map', () => {
  it('renders a div with default className "cities__map"', () => {
    const { container } = render(
      <Map city={mockOffer.city} offers={[mockOffer]} selectedOfferId={null} />,
    );

    expect(container.querySelector('.cities__map')).toBeInTheDocument();
  });

  it('renders a div with custom className when provided', () => {
    const { container } = render(
      <Map
        city={mockOffer.city}
        offers={[mockOffer]}
        selectedOfferId={null}
        className="offer__map map"
      />,
    );

    expect(container.querySelector('.offer__map')).toBeInTheDocument();
    expect(container.querySelector('.cities__map')).not.toBeInTheDocument();
  });
});
