import { render, screen, fireEvent } from '@testing-library/react';
import { expect, it, describe, vi, beforeEach } from 'vitest';
import { DocumentSettings } from '../DocumentSettings';

const mockFetch = vi.fn();
global.fetch = mockFetch;

const defaultSettings = {
  paper_size: "a4paper",
  font_size: "11pt",
  margins: "0.75in",
  template_name: "modern_serif"
};

describe('DocumentSettings', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(Storage.prototype, 'getItem').mockReturnValue('test-token');
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => [
        { id: "modern_serif", name: "Modern Serif", is_system: true },
        { id: "minimalist_sans", name: "Minimalist Sans", is_system: true }
      ]
    });
  });

  it('renders Templates heading', () => {
    render(
      <DocumentSettings
        settings={defaultSettings}
        onChange={vi.fn()}
        onEditTemplate={vi.fn()}
      />
    );
    expect(screen.getByText(/Templates/i)).toBeInTheDocument();
  });

  it('renders system template cards', () => {
    render(
      <DocumentSettings
        settings={defaultSettings}
        onChange={vi.fn()}
        onEditTemplate={vi.fn()}
      />
    );
    expect(screen.getByText("Modern Serif")).toBeInTheDocument();
    expect(screen.getByText("Minimalist Sans")).toBeInTheDocument();
  });
});
