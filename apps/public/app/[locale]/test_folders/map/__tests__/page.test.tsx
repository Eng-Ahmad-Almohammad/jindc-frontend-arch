import React from 'react';
import { render } from '@testing-library/react';
import JordanMapPopulation from '../../test_folders/map/page';

// Mock maplibre-gl
jest.mock('maplibre-gl', () => ({
  Map: jest.fn(() => ({
    addControl: jest.fn(),
    on: jest.fn(),
    remove: jest.fn(),
    addSource: jest.fn(),
    addLayer: jest.fn(),
    getSource: jest.fn(() => ({
      setData: jest.fn(),
    })),
    flyTo: jest.fn(),
  })),
  NavigationControl: jest.fn(),
  Popup: jest.fn(() => ({
    setLngLat: jest.fn().mockReturnThis(),
    setHTML: jest.fn().mockReturnThis(),
    addTo: jest.fn().mockReturnThis(),
  })),
  LngLatBounds: jest.fn(() => ({
    extend: jest.fn(),
    getCenter: jest.fn(() => [36.0, 31.0]),
  })),
}));

// Mock fetch for GeoJSON
global.fetch = jest.fn(() =>
  Promise.resolve({
    json: () =>
      Promise.resolve({
        type: 'FeatureCollection',
        features: [],
      }),
  })
) as jest.Mock;

describe('JordanMapPopulation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders map container', () => {
    const { container } = render(<JordanMapPopulation />);

    const mapDiv = container.querySelector('div');
    expect(mapDiv).toBeInTheDocument();
  });

  it('applies correct styles to map container', () => {
    const { container } = render(<JordanMapPopulation />);

    const mapDiv = container.querySelector('div');
    expect(mapDiv).toHaveStyle({ height: '100vh', width: '100%' });
  });

  it('renders without errors', () => {
    expect(() => render(<JordanMapPopulation />)).not.toThrow();
  });
});
