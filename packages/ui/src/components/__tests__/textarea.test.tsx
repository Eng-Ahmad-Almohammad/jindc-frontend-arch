import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Textarea } from '../textarea';

describe('Textarea', () => {
  it('renders and updates value', () => {
    render(<Textarea placeholder="Enter text" />);
    const ta = screen.getByPlaceholderText('Enter text') as HTMLTextAreaElement;
    expect(ta).toBeInTheDocument();
    fireEvent.change(ta, { target: { value: 'hello' } });
    expect(ta.value).toBe('hello');
  });
});
