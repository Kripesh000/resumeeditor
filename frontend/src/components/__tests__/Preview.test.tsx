import { render, screen } from '@testing-library/react';
import { Preview } from '../Preview';
import { expect, it } from 'vitest';

it('renders the loading state', () => {
  render(<Preview loading={true} />);
  expect(screen.getByText(/Crafting your professional legacy/i)).toBeInTheDocument();
});

it('renders the PDF iframe when a URL is provided', () => {
  render(<Preview pdfUrl="blob:http://localhost:3000/123" />);
  const iframe = screen.getByTitle(/Resume Preview/i);
  expect(iframe).toBeInTheDocument();
  expect(iframe).toHaveAttribute('src', expect.stringContaining('blob:'));
});

it('renders the placeholder when no PDF exists', () => {
  render(<Preview />);
  expect(screen.getByText(/Ready to Build/i)).toBeInTheDocument();
});
