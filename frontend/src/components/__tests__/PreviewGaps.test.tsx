import { render, screen } from '@testing-library/react';
import { expect, it, describe } from 'vitest';
import { Preview } from '../Preview';

describe('Preview Component Gaps', () => {
  it('renders correctly without pdfUrl and not loading', () => {
    render(<Preview pdfUrl="" loading={false} />);
    expect(screen.getByText(/Ready to Build/i)).toBeInTheDocument();
  });

  it('renders loading state without pdfUrl', () => {
    render(<Preview pdfUrl="" loading={true} />);
    expect(screen.getByText(/Crafting your professional legacy/i)).toBeInTheDocument();
  });

  it('renders iframe with loading state', () => {
    render(<Preview pdfUrl="test.pdf" loading={true} />);
    const iframe = screen.getByTitle("Resume Preview");
    expect(iframe).toHaveClass('opacity-60');
    expect(screen.getByText(/Generating latest version/i)).toBeInTheDocument();
  });

  it('renders iframe without loading state', () => {
    render(<Preview pdfUrl="test.pdf" loading={false} />);
    const iframe = screen.getByTitle("Resume Preview");
    expect(iframe).toHaveClass('opacity-100');
    expect(screen.queryByText(/Generating latest version/i)).not.toBeInTheDocument();
  });
});
