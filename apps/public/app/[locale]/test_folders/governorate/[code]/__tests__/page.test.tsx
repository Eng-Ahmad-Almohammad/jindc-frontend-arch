import React from 'react';
import { render, screen } from '@testing-library/react';
import GovernorateDetail from '../page';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useParams: () => ({ code: 'JO-AM' }),
}));

// Mock next/link
jest.mock('next/link', () => {
  return function MockLink({
    children,
    href,
  }: {
    children: React.ReactNode;
    href: string;
  }) {
    return <a href={href}>{children}</a>;
  };
});

// Mock maplibre-gl
jest.mock('maplibre-gl', () => ({
  Map: jest.fn(() => ({
    addControl: jest.fn(),
    on: jest.fn(),
    remove: jest.fn(),
    addSource: jest.fn(),
    addLayer: jest.fn(),
    fitBounds: jest.fn(),
    setMaxZoom: jest.fn(),
    setMinZoom: jest.fn(),
  })),
  NavigationControl: jest.fn(),
  LngLatBounds: jest.fn(() => ({
    extend: jest.fn(),
  })),
}));

// Mock echarts
jest.mock('echarts', () => ({
  init: jest.fn(() => ({
    setOption: jest.fn(),
  })),
  graphic: {
    LinearGradient: jest.fn(),
  },
  dispose: jest.fn(),
}));

// Mock fetch for GeoJSON
global.fetch = jest.fn(() =>
  Promise.resolve({
    json: () =>
      Promise.resolve({
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            properties: {
              shapeISO: 'JO-AM',
              shapeName: 'Amman',
            },
            geometry: {
              type: 'Polygon',
              coordinates: [
                [
                  [36.0, 31.0],
                  [36.1, 31.1],
                  [36.0, 31.0],
                ],
              ],
            },
          },
        ],
      }),
  })
) as jest.Mock;

describe('GovernorateDetail', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders component without errors', () => {
    const { container } = render(<GovernorateDetail />);

    // Component should render
    expect(container).toBeInTheDocument();
  });

  it('renders governorate name after data loads', async () => {
    render(<GovernorateDetail />);

    // Wait for async data to load - use getAllByText since text appears multiple times
    const elements = await screen.findAllByText(/Amman Governorate/i);

    expect(elements.length).toBeGreaterThan(0);
    expect(elements[0]).toBeInTheDocument();
  });

  it('renders back to map button', async () => {
    render(<GovernorateDetail />);

    await screen.findByText(/Back to Map/i);

    const backButton = screen.getByText(/Back to Map/i);
    expect(backButton).toBeInTheDocument();
    expect(backButton.closest('a')).toHaveAttribute('href', '/map');
  });

  it('renders key stats cards', async () => {
    render(<GovernorateDetail />);

    await screen.findByText(/Total Population/i);

    expect(screen.getByText(/Total Population/i)).toBeInTheDocument();
    expect(screen.getByText(/% of Jordan/i)).toBeInTheDocument();
    expect(screen.getByText(/Unemployment/i)).toBeInTheDocument();
    expect(screen.getByText(/Avg. Income/i)).toBeInTheDocument();
  });

  it('renders map container', async () => {
    const { container } = render(<GovernorateDetail />);

    // Wait for data to load using a unique text
    await screen.findByText(/Total Population/i);

    const mapContainer = container.querySelector('[style*="height: 500px"]');
    expect(mapContainer).toBeInTheDocument();
  });
});
