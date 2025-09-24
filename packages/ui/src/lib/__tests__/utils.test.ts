import { cn } from '../utils';

describe('cn utility function', () => {
  it('merges class names correctly', () => {
    const result = cn('flex', 'items-center', 'justify-center');
    expect(result).toBe('flex items-center justify-center');
  });

  it('handles conditional classes', () => {
    const shouldShow = true;
    const shouldHide = false;
    const result = cn(
      'flex',
      shouldShow && 'items-center',
      shouldHide && 'hidden'
    );
    expect(result).toBe('flex items-center');
  });

  it('merges tailwind classes with conflicts', () => {
    const result = cn('px-2 py-1', 'p-4');
    expect(result).toBe('p-4');
  });

  it('handles undefined and null values', () => {
    const result = cn('flex', undefined, null, 'items-center');
    expect(result).toBe('flex items-center');
  });

  it('handles arrays of classes', () => {
    const result = cn(['flex', 'items-center'], 'justify-center');
    expect(result).toBe('flex items-center justify-center');
  });

  it('handles empty input', () => {
    const result = cn();
    expect(result).toBe('');
  });
});
