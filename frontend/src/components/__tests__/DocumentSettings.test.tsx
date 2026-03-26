import { render, screen, fireEvent, act } from '@testing-library/react';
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

  it('renders Templates heading', async () => {
    await act(async () => {
      render(
        <DocumentSettings
          settings={defaultSettings}
          onChange={vi.fn()}
          onEditTemplate={vi.fn()}
        />
      );
    });
    expect(screen.getByText(/Templates/i)).toBeInTheDocument();
  });

  it('calls onChange when a template is clicked', async () => {
    const onChange = vi.fn();
    await act(async () => {
      render(
        <DocumentSettings
          settings={defaultSettings}
          onChange={onChange}
          onEditTemplate={vi.fn()}
        />
      );
    });
    const templateCard = await screen.findByText("Minimalist Sans");
    fireEvent.click(templateCard);
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ template_name: "minimalist_sans" }));
  });

  it('handles failed template fetch gracefully', async () => {
    // vi.mocked(fetchWithAuth) is already set in setupTests or earlier
    // For this test we want it to return a non-ok response
    const fetchMock = vi.spyOn(global, 'fetch').mockImplementationOnce(() => 
      Promise.resolve({ ok: false, status: 500 } as Response)
    );
    await act(async () => {
      render(
        <DocumentSettings
          settings={defaultSettings}
          onChange={vi.fn()}
          onEditTemplate={vi.fn()}
        />
      );
    });
    // Should not crash
    expect(screen.getByText(/Templates/i)).toBeInTheDocument();
    fetchMock.mockRestore();
  });

  it('uses provided template_name if present', async () => {
    const settingsWithTpl = { ...defaultSettings, template_name: "minimalist_sans" };
    await act(async () => {
      render(
        <DocumentSettings
          settings={settingsWithTpl}
          onChange={vi.fn()}
          onEditTemplate={vi.fn()}
        />
      );
    });
    // Check if minimalist_sans card has the checkmark
    const checkmark = screen.getByText("✓");
    expect(checkmark.closest('.group')).toHaveTextContent("Minimalist Sans");
  });

  it('uses modern_serif as fallback template_name', async () => {
    const settingsNoTpl = { ...defaultSettings };
    delete (settingsNoTpl as any).template_name;
    await act(async () => {
      render(
        <DocumentSettings
          settings={settingsNoTpl}
          onChange={vi.fn()}
          onEditTemplate={vi.fn()}
        />
      );
    });
    // modern_serif is usually the default, check if it's selected
    const checkmark = screen.getByText("✓");
    expect(checkmark.closest('.group')).toHaveTextContent("Modern Serif");
  });
});
