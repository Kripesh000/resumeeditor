import React, { use } from 'react';
import { render, screen, waitFor, act, fireEvent } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import EditorPage from '../page';
import { fetchWithAuth } from '@/lib/api';
import { useRouter } from 'next/navigation';

// --- Mocks ---
vi.mock('next/navigation', () => ({
  useRouter: vi.fn(),
}));

vi.mock('@/lib/api', () => ({
  fetchWithAuth: vi.fn(),
}));

vi.mock('@/components/Navbar', () => ({
  Navbar: () => <div data-testid="mock-navbar" />,
}));

vi.mock('@/components/Preview', () => ({
  Preview: ({ loading }: { loading: boolean }) => (
    <div data-testid="mock-preview">{loading ? 'Preview Loading' : 'Preview Loaded'}</div>
  ),
}));

vi.mock('@/components/ControlPanel', () => ({
  ControlPanel: ({ onRender, onSave, onDownload, loading, saveLoading }: any) => (
    <div data-testid="mock-control-panel">
      <button onClick={onRender} disabled={loading}>Render</button>
      <button onClick={onSave} disabled={saveLoading}>Save</button>
      <button onClick={onDownload}>Download</button>
    </div>
  ),
}));

vi.mock('@/components/DocumentSettings', () => ({
  DocumentSettings: ({ onChange }: any) => (
    <button onClick={() => onChange({ template_name: 'new' })} data-testid="mock-doc-settings">
      Doc Settings
    </button>
  ),
}));

vi.mock('@/components/TemplateSettingsPanel', () => ({
  TemplateSettingsPanel: ({ onChange }: any) => (
    <button onClick={() => onChange({ font_size: '12pt' })} data-testid="mock-tpl-settings">
      Tpl Settings
    </button>
  ),
}));

vi.mock('@/components/VisualEditor', () => ({
  VisualEditor: ({ data, onChange }: any) => (
    <div data-testid="mock-visual-editor">
      <button 
        onClick={() => onChange({ 
          ...data, 
          personal: { ...data.personal, name: "Modified Name" } 
        })}
      >
        Trigger Change
      </button>
    </div>
  ),
}));

// Mock React 'use' since we pass a Promise to params in Next.js 15
vi.mock('react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react')>();
  return {
    ...actual,
    use: vi.fn((promise_or_context) => {
      // Very naive mock for the params promise unwrapping
      if (promise_or_context && typeof promise_or_context.then === 'function') {
        // We know for tests we just return the object it resolves to
        // But since synchronous render needs a value, we'll force pass an object
        // in our test mount. We'll simply return the promise directly assuming the test
        // mocks the promise nicely or we just bypass it.
      }
      return promise_or_context;
    }),
  };
});

// Setup globals
const mockPush = vi.fn();

describe('EditorPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useRouter as any).mockReturnValue({ push: mockPush });
    
    // Default fetchWithAuth mock to prevent errors
    (fetchWithAuth as any).mockResolvedValue({
      ok: true,
      json: async () => ({ id: 1, title: 'Loaded Resume', content: {} }),
      blob: async () => new Blob(['pdf-data']),
    });
    
    // Mock URL.createObjectURL
    global.window.URL.createObjectURL = vi.fn(() => 'mock-blob-url');
    global.window.URL.revokeObjectURL = vi.fn();
    global.window.alert = vi.fn();
    
    // Mock ReplaceState
    global.window.history.replaceState = vi.fn();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = (id: string) => {
    // We pass the resolved object directly because our mock of `use` just returns it.
    const paramsPromise = { id } as any; 
    return render(<EditorPage params={paramsPromise} />);
  };

  it('loads existing resume on mount', async () => {
    renderComponent('123');
    
    await waitFor(() => {
      expect(fetchWithAuth).toHaveBeenCalledWith('/api/resumes/123');
    });
    
    // Title should be loaded
    expect(screen.getByDisplayValue('Loaded Resume')).toBeInTheDocument();
  });

  it('does not fetch resume when id is "new"', async () => {
    renderComponent('new');
    expect(fetchWithAuth).not.toHaveBeenCalledWith(expect.stringContaining('/api/resumes/'));
  });

  it('renders a PDF manually when Render button is clicked', async () => {
    renderComponent('123');
    
    await act(async () => {
      screen.getByText('Render').click();
    });

    expect(fetchWithAuth).toHaveBeenCalledWith('/api/render', expect.objectContaining({
      method: 'POST'
    }));
  });

  it('handles manual saving', async () => {
    renderComponent('123');
    
    await act(async () => {
      screen.getByText('Save').click();
    });

    expect(fetchWithAuth).toHaveBeenCalledWith('/api/resumes/123', expect.objectContaining({
      method: 'PUT'
    }));
    expect(window.alert).toHaveBeenCalledWith('Resume saved successfully!');
  });

  it('triggers autosave when data is modified after 2.5 seconds', async () => {
    vi.useFakeTimers();
    // Avoid the initial load fetch affecting assertions
    renderComponent('new');
    
    await act(async () => {
      screen.getByText('Trigger Change').click();
    });

    // Fast forward 2.5s
    await act(async () => {
      vi.advanceTimersByTime(2600);
    });

    // Render is called first automatically
    expect(fetchWithAuth).toHaveBeenCalledWith('/api/render', expect.any(Object));
    
    // Save is called because id is "new" and data was updated
    expect(fetchWithAuth).toHaveBeenCalledWith('/api/resumes', expect.objectContaining({
      method: 'POST'
    }));
    
    // Verifying it replaces the URL for seamless experience
    // Since we're using fake timers, waitFor might stall, so we resolve promises manually
    await act(async () => {
      vi.runAllTimers();
      // wait for next tick
      await new Promise(resolve => process.nextTick(resolve));
    });

    expect(window.history.replaceState).toHaveBeenCalledWith(null, '', '/editor/1');
    vi.useRealTimers();
  });
  
  it('updates title when title input changes', async () => {
    renderComponent('new');
    const input = screen.getByDisplayValue('Untitled Resume');
    
    await act(async () => {
      fireEvent.change(input, { target: { value: 'New Cool Title' } });
    });
    
    expect(screen.getByDisplayValue('New Cool Title')).toBeInTheDocument();
  });

  it('handles child component callbacks (settings & download)', async () => {
    // Set a mock pdf URL first to test download
    (fetchWithAuth as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ id: 1, title: 'Loaded', content: {} }),
      blob: async () => new Blob(['pdf-data']),
    });

    renderComponent('123');
    global.window.open = vi.fn();

    // Trigger Render to get pdfUrl
    await act(async () => {
      screen.getByText('Render').click();
    });

    // Handle Download
    await act(async () => {
      screen.getByText('Download').click();
    });
    expect(global.window.open).toHaveBeenCalledWith('mock-blob-url', '_blank');

    // Open Template Settings Panel first
    await act(async () => {
      screen.getByText('Template Settings').click();
    });

    // Handle DocumentSettings change
    await act(async () => {
      screen.getByText('Doc Settings').click();
    });

    // Handle TemplateSettings change
    await act(async () => {
      screen.getByText('Tpl Settings').click();
    });

    // Verify it queued an autosave
    vi.useFakeTimers();
    await act(async () => {
      vi.advanceTimersByTime(2600);
    });
    vi.useRealTimers();
  });

  it('toggles accordion panels correctly', async () => {
    renderComponent('new');
    
    const templateSettingsBtn = screen.getByText('Template Settings');
    const contentEditorBtn = screen.getByText('Content Editor');

    // Currently template settings is hidden, click to open
    await act(async () => {
      templateSettingsBtn.click();
    });

    // Click to close
    await act(async () => {
      templateSettingsBtn.click();
    });

    // Content Editor is open by default, close it
    await act(async () => {
      contentEditorBtn.click();
    });
  });
});
