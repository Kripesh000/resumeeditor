import { render, screen, fireEvent } from '@testing-library/react';
import { expect, it, describe, vi } from 'vitest';
import { TemplateSettingsPanel } from '../TemplateSettingsPanel';

const defaultSettings = {
  primary_color: "#000000",
  font_family: "serif",
  font_size: "11pt",
  line_height: "1.15",
  margins: "0.75in",
  section_spacing: "2.5ex",
  item_spacing: "1.5ex",
  paragraph_spacing: "1ex",
  bullet_style: "dot"
};

describe('TemplateSettingsPanel', () => {
  it('renders color presets', () => {
    render(<TemplateSettingsPanel settings={defaultSettings} onChange={vi.fn()} />);
    expect(screen.getByTitle("Midnight")).toBeInTheDocument();
    expect(screen.getByTitle("Navy")).toBeInTheDocument();
  });

  it('calls onChange when a color preset is clicked', () => {
    const onChange = vi.fn();
    render(<TemplateSettingsPanel settings={defaultSettings} onChange={onChange} />);
    fireEvent.click(screen.getByTitle("Navy"));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ primary_color: "#1E3A5F" }));
  });

  it('calls onChange when custom color is entered', () => {
    const onChange = vi.fn();
    render(<TemplateSettingsPanel settings={defaultSettings} onChange={onChange} />);
    const inputs = screen.getAllByDisplayValue("#000000");
    // The text input is usually the second one
    fireEvent.change(inputs[1], { target: { value: "#FF0000" } });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ primary_color: "#FF0000" }));
  });

  it('renders font options', () => {
    render(<TemplateSettingsPanel settings={defaultSettings} onChange={vi.fn()} />);
    expect(screen.getByText("Inter")).toBeInTheDocument();
    expect(screen.getByText("Latin Modern")).toBeInTheDocument();
  });

  it('calls onChange when font is clicked', () => {
    const onChange = vi.fn();
    render(<TemplateSettingsPanel settings={defaultSettings} onChange={onChange} />);
    fireEvent.click(screen.getByText("Inter"));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ font_family: "inter" }));
  });

  it('calls onChange when font size is adjusted', () => {
    const onChange = vi.fn();
    render(<TemplateSettingsPanel settings={defaultSettings} onChange={onChange} />);
    const sliders = screen.getAllByRole('slider');
    // Font size is the first slider (idx 0)
    fireEvent.input(sliders[0], { target: { value: "12" } });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ font_size: "12pt" }));
  });

  it('calls onChange when line height is adjusted', () => {
    const onChange = vi.fn();
    render(<TemplateSettingsPanel settings={defaultSettings} onChange={onChange} />);
    const sliders = screen.getAllByRole('slider');
    // Line height is the second slider (idx 1)
    fireEvent.input(sliders[1], { target: { value: "1.5" } });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ line_height: "1.5" }));
  });

  it('calls onChange when margins are adjusted', () => {
    const onChange = vi.fn();
    render(<TemplateSettingsPanel settings={defaultSettings} onChange={onChange} />);
    const sliders = screen.getAllByRole('slider');
    // Margins is the third slider (idx 2)
    fireEvent.input(sliders[2], { target: { value: "1.0" } });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ margins: "1.0in" }));
  });

  it('calls onChange when section spacing is adjusted', () => {
    const onChange = vi.fn();
    render(<TemplateSettingsPanel settings={defaultSettings} onChange={onChange} />);
    const sliders = screen.getAllByRole('slider');
    // Section spacing is the fourth slider (idx 3)
    fireEvent.input(sliders[3], { target: { value: "3.5" } });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ section_spacing: "3.5ex" }));
  });

  it('calls onChange when item spacing is adjusted', () => {
    const onChange = vi.fn();
    render(<TemplateSettingsPanel settings={defaultSettings} onChange={onChange} />);
    const sliders = screen.getAllByRole('slider');
    // Item spacing is the fifth slider (idx 4)
    fireEvent.input(sliders[4], { target: { value: "2.0" } });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ item_spacing: "2.0ex" }));
  });

  it('calls onChange when paragraph spacing is adjusted', () => {
    const onChange = vi.fn();
    render(<TemplateSettingsPanel settings={defaultSettings} onChange={onChange} />);
    const sliders = screen.getAllByRole('slider');
    // Paragraph spacing is the sixth slider (idx 5)
    fireEvent.input(sliders[5], { target: { value: "1.5" } });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ paragraph_spacing: "1.5ex" }));
  });

  it('calls onChange when color input changes', () => {
    const onChange = vi.fn();
    render(<TemplateSettingsPanel settings={defaultSettings} onChange={onChange} />);
    const inputs = screen.getAllByRole('generic'); 
    // Actually, finding by type="color" is safer if it's rendered as such
    const colorInput = screen.getAllByRole('textbox').find(i => (i as HTMLInputElement).type === 'color') 
                       || screen.getAllByDisplayValue("#000000")[0];
    fireEvent.change(colorInput, { target: { value: "#0000ff" } });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ primary_color: "#0000ff" }));
  });

  it('renders correctly with empty settings', () => {
    render(<TemplateSettingsPanel settings={{}} onChange={vi.fn()} />);
    expect(screen.getByText("Latin Modern")).toBeInTheDocument();
  });

  it('calls onChange when bullet style is clicked', () => {
    const onChange = vi.fn();
    render(<TemplateSettingsPanel settings={defaultSettings} onChange={onChange} />);
    fireEvent.click(screen.getByText("Square"));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ bullet_style: "square" }));
  });
});
