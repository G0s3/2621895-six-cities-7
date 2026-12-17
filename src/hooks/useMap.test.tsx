import { renderHook } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useRef } from 'react';
import { useMap } from './useMap';

const mockMapInstance = {
  remove: vi.fn(),
  addLayer: vi.fn(),
};

const mockTileLayerInstance = { addTo: vi.fn() };

vi.mock('leaflet', () => ({
  default: {
    map: vi.fn(() => mockMapInstance),
    tileLayer: vi.fn(() => mockTileLayerInstance),
    layerGroup: vi.fn(() => ({
      addTo: vi.fn().mockReturnValue({ clearLayers: vi.fn() }),
    })),
    marker: vi.fn(() => ({ addTo: vi.fn() })),
    icon: vi.fn(() => ({})),
  },
}));

const TEST_LOCATION = { latitude: 52.3741, longitude: 4.9014, zoom: 12 };

describe('useMap', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns null when mapRef.current is null', () => {
    const { result } = renderHook(() => {
      const ref = useRef<HTMLElement | null>(null);
      return useMap(ref, TEST_LOCATION);
    });

    expect(result.current).toBeNull();
  });

  it('returns a map instance when mapRef is attached to a DOM element', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);

    const { result } = renderHook(() => {
      const ref = useRef<HTMLElement | null>(container);
      return useMap(ref, TEST_LOCATION);
    });

    expect(result.current).toBe(mockMapInstance);

    document.body.removeChild(container);
  });

  it('initializes leaflet.map only once even after re-renders', async () => {
    const leaflet = (await import('leaflet')).default;
    const container = document.createElement('div');
    document.body.appendChild(container);

    const { rerender } = renderHook(
      ({ location }: { location: typeof TEST_LOCATION }) => {
        const ref = useRef<HTMLElement | null>(container);
        return useMap(ref, location);
      },
      { initialProps: { location: TEST_LOCATION } },
    );

    rerender({ location: { latitude: 48.8566, longitude: 2.3522, zoom: 10 } });

    expect(leaflet.map).toHaveBeenCalledTimes(1);

    document.body.removeChild(container);
  });

  it('calls leaflet.tileLayer and adds it to the map', async () => {
    const leaflet = (await import('leaflet')).default;
    const container = document.createElement('div');
    document.body.appendChild(container);

    renderHook(() => {
      const ref = useRef<HTMLElement | null>(container);
      return useMap(ref, TEST_LOCATION);
    });

    expect(leaflet.tileLayer).toHaveBeenCalledTimes(1);
    expect(mockTileLayerInstance.addTo).toHaveBeenCalledWith(mockMapInstance);

    document.body.removeChild(container);
  });
});
