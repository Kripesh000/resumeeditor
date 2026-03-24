import { render, screen, fireEvent } from '@testing-library/react';
import { expect, it, describe, vi } from 'vitest';

// Mock next/navigation
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

// Mock next/link
vi.mock('next/link', () => ({
  default: ({ children, href, ...props }: any) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

import { Navbar } from '../Navbar';

describe('Navbar', () => {
  it('renders the app name', () => {
    render(<Navbar />);
    expect(screen.getByText("ResumeStudio")).toBeInTheDocument();
  });

  it('renders Dashboard link', () => {
    render(<Navbar />);
    expect(screen.getByText("Dashboard")).toBeInTheDocument();
    const link = screen.getByText("Dashboard").closest('a');
    expect(link).toHaveAttribute('href', '/dashboard');
  });

  it('renders Logout button', () => {
    render(<Navbar />);
    expect(screen.getByText("Logout")).toBeInTheDocument();
  });

  it('clears token on logout', () => {
    const removeItem = vi.spyOn(Storage.prototype, 'removeItem');
    render(<Navbar />);
    fireEvent.click(screen.getByText("Logout"));
    expect(removeItem).toHaveBeenCalledWith("token");
    removeItem.mockRestore();
  });

  it('renders R logo', () => {
    render(<Navbar />);
    expect(screen.getByText("R")).toBeInTheDocument();
  });
});
