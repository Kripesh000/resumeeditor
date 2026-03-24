import { render, screen, fireEvent } from '@testing-library/react';
import { expect, it, describe, vi } from 'vitest';
import { VisualEditor } from '../VisualEditor';

const makeData = () => ({
  personal: {
    name: "John Doe",
    email: "john@example.com",
    phone: "+1 234 567 890",
    location: "San Francisco, CA",
    website: "johndoe.com",
    title: "Engineer"
  },
  sections: [
    {
      id: 1,
      title: "Experience",
      type: "experience",
      items: [
        {
          organization: "Tech Corp",
          role: "SWE",
          date: "2020 -- Present",
          location: "SF",
          bullets: ["Built APIs"]
        }
      ]
    },
    {
      id: 2,
      title: "Skills",
      type: "skills",
      items: [
        { label: "Languages", list: ["Python"] }
      ]
    }
  ]
});

describe('VisualEditor', () => {
  it('renders personal details', () => {
    render(<VisualEditor data={makeData()} onChange={vi.fn()} />);
    expect(screen.getByDisplayValue("John Doe")).toBeInTheDocument();
    expect(screen.getByDisplayValue("john@example.com")).toBeInTheDocument();
    expect(screen.getByDisplayValue("San Francisco, CA")).toBeInTheDocument();
  });

  it('renders all sections', () => {
    render(<VisualEditor data={makeData()} onChange={vi.fn()} />);
    expect(screen.getByDisplayValue("Experience")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Skills")).toBeInTheDocument();
  });

  it('calls onChange when personal name is edited', () => {
    const onChange = vi.fn();
    render(<VisualEditor data={makeData()} onChange={onChange} />);
    fireEvent.change(screen.getByDisplayValue("John Doe"), {
      target: { value: "Jane Doe" }
    });
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        personal: expect.objectContaining({ name: "Jane Doe" })
      })
    );
  });

  it('calls onChange when personal title is edited', () => {
    const onChange = vi.fn();
    render(<VisualEditor data={makeData()} onChange={onChange} />);
    fireEvent.change(screen.getByDisplayValue("Engineer"), { target: { value: "Lead Engineer" } });
    expect(onChange).toHaveBeenCalled();
  });

  it('calls onChange when email is edited', () => {
    const onChange = vi.fn();
    render(<VisualEditor data={makeData()} onChange={onChange} />);
    fireEvent.change(screen.getByDisplayValue("john@example.com"), { target: { value: "jane@example.com" } });
    expect(onChange).toHaveBeenCalled();
  });

  it('calls onChange when phone is edited', () => {
    const onChange = vi.fn();
    render(<VisualEditor data={makeData()} onChange={onChange} />);
    fireEvent.change(screen.getByDisplayValue("+1 234 567 890"), { target: { value: "+1 987 654 321" } });
    expect(onChange).toHaveBeenCalled();
  });

  it('calls onChange when location is edited', () => {
    const onChange = vi.fn();
    render(<VisualEditor data={makeData()} onChange={onChange} />);
    fireEvent.change(screen.getByDisplayValue("San Francisco, CA"), { target: { value: "Seattle, WA" } });
    expect(onChange).toHaveBeenCalled();
  });

  it('calls onChange when website is edited', () => {
    const onChange = vi.fn();
    render(<VisualEditor data={makeData()} onChange={onChange} />);
    fireEvent.change(screen.getByDisplayValue("johndoe.com"), { target: { value: "janedoe.com" } });
    expect(onChange).toHaveBeenCalled();
  });

  it('renders add section buttons with new industry labels', () => {
    render(<VisualEditor data={makeData()} onChange={vi.fn()} />);
    expect(screen.getByText(/Work Experience/i)).toBeInTheDocument();
    expect(screen.getByText(/Education/i)).toBeInTheDocument();
    expect(screen.getByText(/Skill Sets/i)).toBeInTheDocument();
    expect(screen.getByText(/Projects/i)).toBeInTheDocument();
  });

  it('adds experience section when Work Experience button is clicked', () => {
    const onChange = vi.fn();
    const data = makeData();
    render(<VisualEditor data={data} onChange={onChange} />);

    const addBtn = screen.getByText(/Work Experience/i).closest('button');
    if (addBtn) {
      fireEvent.click(addBtn);
      expect(onChange).toHaveBeenCalledWith(
        expect.objectContaining({
          sections: expect.arrayContaining([
            expect.objectContaining({ type: "experience" })
          ])
        })
      );
    }
  });

  it('renders Personal Details heading', () => {
    render(<VisualEditor data={makeData()} onChange={vi.fn()} />);
    expect(screen.getByText("Personal Details")).toBeInTheDocument();
  });

  it('renders phone and website fields', () => {
    render(<VisualEditor data={makeData()} onChange={vi.fn()} />);
    expect(screen.getByDisplayValue("+1 234 567 890")).toBeInTheDocument();
    expect(screen.getByDisplayValue("johndoe.com")).toBeInTheDocument();
  });

  it('calls onChange when a section is deleted', () => {
    const onChange = vi.fn();
    render(<VisualEditor data={makeData()} onChange={onChange} />);
    const deleteBtns = screen.getAllByTitle("Delete Section");
    fireEvent.click(deleteBtns[0]);
    expect(onChange).toHaveBeenCalled();
  });

  it('calls onChange when a section is moved up', () => {
    const onChange = vi.fn();
    render(<VisualEditor data={makeData()} onChange={onChange} />);
    const moveUpBtns = screen.getAllByTitle("Move Up");
    // Click move up on the second section
    fireEvent.click(moveUpBtns[1]);
    expect(onChange).toHaveBeenCalled();
  });

  it('calls onChange when a section is moved down', () => {
    const onChange = vi.fn();
    render(<VisualEditor data={makeData()} onChange={onChange} />);
    const moveDownBtns = screen.getAllByTitle("Move Down");
    // Click move down on the first section
    fireEvent.click(moveDownBtns[0]);
    expect(onChange).toHaveBeenCalled();
  });
});
