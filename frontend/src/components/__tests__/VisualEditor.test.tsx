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
    fireEvent.click(moveUpBtns[1]);
    expect(onChange).toHaveBeenCalled();
  });

  it('calls onChange when a section is moved down', () => {
    const onChange = vi.fn();
    render(<VisualEditor data={makeData()} onChange={onChange} />);
    const moveDownBtns = screen.getAllByTitle("Move Down");
    fireEvent.click(moveDownBtns[0]);
    expect(onChange).toHaveBeenCalled();
  });

  it('calls onChange when GitHub is edited', () => {
    const onChange = vi.fn();
    render(<VisualEditor data={makeData()} onChange={onChange} />);
    fireEvent.change(screen.getByPlaceholderText("github.com/johndoe"), { target: { value: "github.com/janedoe" } });
    expect(onChange).toHaveBeenCalled();
  });

  it('adds other section when Other Content button is clicked', () => {
    const onChange = vi.fn();
    render(<VisualEditor data={makeData()} onChange={onChange} />);

    const addBtn = screen.getByText(/Other Content/i).closest('button');
    if (addBtn) {
      fireEvent.click(addBtn);
      expect(onChange).toHaveBeenCalledWith(
        expect.objectContaining({
          sections: expect.arrayContaining([
            expect.objectContaining({ type: "other" })
          ])
        })
      );
    }
  });

  it('adds skills section with default item', () => {
    const onChange = vi.fn();
    render(<VisualEditor data={makeData()} onChange={onChange} />);
    const addBtn = screen.getByText(/Skill Sets/i).closest('button');
    if (addBtn) {
      fireEvent.click(addBtn);
      expect(onChange).toHaveBeenCalledWith(
        expect.objectContaining({
          sections: expect.arrayContaining([
            expect.objectContaining({ type: "skills", items: [{ label: "Skills", list: [""] }] })
          ])
        })
      );
    }
  });

  it('adds projects section', () => {
    const onChange = vi.fn();
    render(<VisualEditor data={makeData()} onChange={onChange} />);
    const addBtn = screen.getByText(/Projects/i).closest('button');
    if (addBtn) {
      fireEvent.click(addBtn);
      expect(onChange).toHaveBeenCalledWith(expect.objectContaining({
        sections: expect.arrayContaining([expect.objectContaining({ type: "projects", items: [] })])
      }));
    }
  });

  it('renders default icon for unknown section type', () => {
    const data = makeData();
    data.sections.push({ id: 99, type: 'unknown', title: 'Unknown', items: [] });
    render(<VisualEditor data={data} onChange={vi.fn()} />);
    expect(screen.getByDisplayValue("Unknown")).toBeInTheDocument();
  });

  it('calls onChange when a section title is edited', () => {
    const onChange = vi.fn();
    render(<VisualEditor data={makeData()} onChange={onChange} />);
    fireEvent.change(screen.getByDisplayValue("Experience"), { target: { value: "Work History" } });
    expect(onChange).toHaveBeenCalled();
  });

  it('adds experience section', () => {
    const onChange = vi.fn();
    // Using empty data ensures all "Add" buttons are visible
    const data = { personal: makeData().personal, sections: [] };
    render(<VisualEditor data={data} onChange={onChange} />);
    const addBtn = screen.getByText("Work Experience");
    fireEvent.click(addBtn);
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({
      sections: expect.arrayContaining([expect.objectContaining({ type: "experience", items: [] })])
    }));
  });

  it('adds education section when Education button is clicked', () => {
    const onChange = vi.fn();
    const data = { personal: makeData().personal, sections: [] };
    render(<VisualEditor data={data} onChange={onChange} />);
    const addBtn = screen.getByText("Education");
    fireEvent.click(addBtn);
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({
      sections: expect.arrayContaining([expect.objectContaining({ type: "education", items: [] })])
    }));
  });

  it('adds other section when Other Content button is clicked', () => {
    const onChange = vi.fn();
    // Use data without "other" section
    const data = { personal: makeData().personal, sections: [] };
    render(<VisualEditor data={data} onChange={onChange} />);
    const addBtn = screen.getByText("Other Content");
    fireEvent.click(addBtn);
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({
      sections: expect.arrayContaining([expect.objectContaining({ type: "other" })])
    }));
  });
  it('adds skills section when Skill Sets button is clicked', () => {
    const onChange = vi.fn();
    const data = { personal: makeData().personal, sections: [] };
    render(<VisualEditor data={data} onChange={onChange} />);
    const addBtn = screen.getByText("Skill Sets");
    fireEvent.click(addBtn);
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({
      sections: expect.arrayContaining([expect.objectContaining({ type: "skills" })])
    }));
  });

  it('moves section down', () => {
    const onChange = vi.fn();
    const data = { 
      personal: makeData().personal, 
      sections: [
        { id: 1, type: "experience", title: "Exp", items: [] },
        { id: 2, type: "education", title: "Edu", items: [] }
      ] 
    };
    render(<VisualEditor data={data} onChange={onChange} />);
    const moveDownBtns = screen.getAllByTitle("Move Down");
    fireEvent.click(moveDownBtns[0]);
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({
      sections: [
        expect.objectContaining({ id: 2 }),
        expect.objectContaining({ id: 1 })
      ]
    }));
  });

  it('renders section with idx fallback when id is missing', () => {
    const data = { 
      personal: makeData().personal, 
      sections: [{ type: "experience", title: "Exp", items: [] }] 
    };
    render(<VisualEditor data={data} onChange={vi.fn()} />);
    expect(screen.getByDisplayValue("Exp")).toBeInTheDocument();
  });
});
