import React from 'react';
import { render, screen } from '@testing-library/react';
import NavBar from '../NavBar';

jest.mock('../LanguageChanger', () => {
  const MockLanguageChanger = () => (
    <select aria-label="language">
      <option value="en">en</option>
    </select>
  );
  MockLanguageChanger.displayName = 'MockLanguageChanger';
  return MockLanguageChanger;
});

describe('NavBar', () => {
  it('renders brand and language selector', () => {
    render(<NavBar />);
    expect(screen.getByText('Admin')).toBeInTheDocument();
    expect(screen.getByLabelText('language')).toBeInTheDocument();
  });
});
