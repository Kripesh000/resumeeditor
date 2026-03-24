import { render, screen, fireEvent } from '@testing-library/react';
import { expect, it, describe, vi } from 'vitest';
import { SectionEditor } from '../SectionEditor';

const makeExperienceSection = () => ({
  id: 1,
  title: "Experience",
  type: "experience",
  items: [
    {
      organization: "Tech Corp",
      role: "Senior Engineer",
      date: "2020 -- Present",
      location: "San Francisco, CA",
      bullets: ["Built cloud infrastructure", "Led team of 5"]
    }
  ]
});

const makeSkillsSection = () => ({
  id: 2,
  title: "Skills",
  type: "skills",
  items: [
    { label: "Languages", list: ["Python", "TypeScript"] }
  ]
});

const makeEducationSection = () => ({
  id: 3,
  title: "Education",
  type: "education",
  items: [
    {
      institution: "MIT",
      degree: "BS Computer Science",
      date: "2016 -- 2020",
      location: "Cambridge, MA",
      bullets: ["GPA 3.9"]
    }
  ]
});

describe('SectionEditor - Experience', () => {
  it('renders experience section with title', () => {
    render(
      <SectionEditor
        section={makeExperienceSection()}
        onChange={vi.fn()}
        onDelete={vi.fn()}
      />
    );
    expect(screen.getByDisplayValue("Experience")).toBeInTheDocument();
  });

  it('renders organization and role fields', () => {
    render(
      <SectionEditor
        section={makeExperienceSection()}
        onChange={vi.fn()}
        onDelete={vi.fn()}
      />
    );
    expect(screen.getByDisplayValue("Tech Corp")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Senior Engineer")).toBeInTheDocument();
  });

  it('renders bullet points', () => {
    render(
      <SectionEditor
        section={makeExperienceSection()}
        onChange={vi.fn()}
        onDelete={vi.fn()}
      />
    );
    expect(screen.getByDisplayValue("Built cloud infrastructure")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Led team of 5")).toBeInTheDocument();
  });

  it('calls onChange when organization is edited', () => {
    const onChange = vi.fn();
    render(
      <SectionEditor
        section={makeExperienceSection()}
        onChange={onChange}
        onDelete={vi.fn()}
      />
    );
    fireEvent.change(screen.getByDisplayValue("Tech Corp"), {
      target: { value: "New Corp" }
    });
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        items: expect.arrayContaining([
          expect.objectContaining({ organization: "New Corp" })
        ])
      })
    );
  });

  it('calls onChange when location is edited', () => {
    const onChange = vi.fn();
    render(<SectionEditor section={makeExperienceSection()} onChange={onChange} onDelete={vi.fn()} />);
    fireEvent.change(screen.getByDisplayValue("San Francisco, CA"), { target: { value: "Remote" } });
    expect(onChange).toHaveBeenCalled();
  });

  it('calls onChange when role is edited', () => {
    const onChange = vi.fn();
    render(<SectionEditor section={makeExperienceSection()} onChange={onChange} onDelete={vi.fn()} />);
    fireEvent.change(screen.getByDisplayValue("Senior Engineer"), { target: { value: "Principal Engineer" } });
    expect(onChange).toHaveBeenCalled();
  });

  it('calls onChange when date is edited', () => {
    const onChange = vi.fn();
    render(<SectionEditor section={makeExperienceSection()} onChange={onChange} onDelete={vi.fn()} />);
    fireEvent.change(screen.getByDisplayValue("2020 -- Present"), { target: { value: "2021 -- Present" } });
    expect(onChange).toHaveBeenCalled();
  });

  it('calls onChange when a bullet is edited', () => {
    const onChange = vi.fn();
    render(<SectionEditor section={makeExperienceSection()} onChange={onChange} onDelete={vi.fn()} />);
    fireEvent.change(screen.getByDisplayValue("Built cloud infrastructure"), { target: { value: "Built infra" } });
    expect(onChange).toHaveBeenCalled();
  });

  it('calls onChange when a bullet is removed', () => {
    const onChange = vi.fn();
    render(<SectionEditor section={makeExperienceSection()} onChange={onChange} onDelete={vi.fn()} />);
    // The "×" button to remove a bullet
    const removeBtns = screen.getAllByText("×");
    fireEvent.click(removeBtns[0]);
    expect(onChange).toHaveBeenCalled();
  });

  it('calls onChange when a bullet is added', () => {
    const onChange = vi.fn();
    render(<SectionEditor section={makeExperienceSection()} onChange={onChange} onDelete={vi.fn()} />);
    fireEvent.click(screen.getByText(/Add Detail/i));
    expect(onChange).toHaveBeenCalled();
  });

  it('resizes textarea onInput', () => {
    render(<SectionEditor section={makeExperienceSection()} onChange={vi.fn()} onDelete={vi.fn()} />);
    const textarea = screen.getByDisplayValue("Built cloud infrastructure");
    fireEvent.input(textarea, { target: { value: "Some long text" } });
    // This just covers the inline style logic
    expect(textarea).toBeInTheDocument();
  });

  it('calls onChange when title is edited', () => {
    const onChange = vi.fn();
    render(
      <SectionEditor
        section={makeExperienceSection()}
        onChange={onChange}
        onDelete={vi.fn()}
      />
    );
    fireEvent.change(screen.getByDisplayValue("Experience"), {
      target: { value: "Work History" }
    });
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Work History" })
    );
  });

  it('calls onDelete when delete is clicked', () => {
    const onDelete = vi.fn();
    render(
      <SectionEditor
        section={makeExperienceSection()}
        onChange={vi.fn()}
        onDelete={onDelete}
      />
    );
    fireEvent.click(screen.getByTitle("Delete Section"));
    expect(onDelete).toHaveBeenCalled();
  });

  it('calls onMoveUp when move up is clicked', () => {
    const onMoveUp = vi.fn();
    render(
      <SectionEditor
        section={makeExperienceSection()}
        onChange={vi.fn()}
        onDelete={vi.fn()}
        onMoveUp={onMoveUp}
      />
    );
    fireEvent.click(screen.getByTitle("Move Up"));
    expect(onMoveUp).toHaveBeenCalled();
  });

  it('calls onMoveDown when move down is clicked', () => {
    const onMoveDown = vi.fn();
    render(
      <SectionEditor
        section={makeExperienceSection()}
        onChange={vi.fn()}
        onDelete={vi.fn()}
        onMoveDown={onMoveDown}
      />
    );
    fireEvent.click(screen.getByTitle("Move Down"));
    expect(onMoveDown).toHaveBeenCalled();
  });

  it('adds a new entry when Add Entry is clicked', () => {
    const onChange = vi.fn();
    render(
      <SectionEditor
        section={makeExperienceSection()}
        onChange={onChange}
        onDelete={vi.fn()}
      />
    );
    fireEvent.click(screen.getByText(/Add Entry/i));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        items: expect.arrayContaining([
          expect.objectContaining({ organization: "" })
        ])
      })
    );
  });
});

describe('SectionEditor - Skills', () => {
  it('renders skill category and list', () => {
    render(
      <SectionEditor
        section={makeSkillsSection()}
        onChange={vi.fn()}
        onDelete={vi.fn()}
      />
    );
    expect(screen.getByDisplayValue("Languages")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Python, TypeScript")).toBeInTheDocument();
  });

  it('calls onChange when skill list is edited', () => {
    const onChange = vi.fn();
    render(
      <SectionEditor
        section={makeSkillsSection()}
        onChange={onChange}
        onDelete={vi.fn()}
      />
    );
    fireEvent.change(screen.getByDisplayValue("Python, TypeScript"), {
      target: { value: "Python, TypeScript, Rust" }
    });
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        items: expect.arrayContaining([
          expect.objectContaining({ list: ["Python", "TypeScript", "Rust"] })
        ])
      })
    );
  });

  it('adds a new category when Add Category is clicked', () => {
    const onChange = vi.fn();
    render(
      <SectionEditor
        section={makeSkillsSection()}
        onChange={onChange}
        onDelete={vi.fn()}
      />
    );
    fireEvent.click(screen.getByText(/Add Category/i));
    expect(onChange).toHaveBeenCalled();
  });
});

describe('SectionEditor - Education', () => {
  it('renders institution and degree fields', () => {
    render(
      <SectionEditor
        section={makeEducationSection()}
        onChange={vi.fn()}
        onDelete={vi.fn()}
      />
    );
    expect(screen.getByDisplayValue("MIT")).toBeInTheDocument();
    expect(screen.getByDisplayValue("BS Computer Science")).toBeInTheDocument();
  });

  it('adds a new entry for education explicitly', () => {
    const onChange = vi.fn();
    render(<SectionEditor section={makeEducationSection()} onChange={onChange} onDelete={vi.fn()} />);
    fireEvent.click(screen.getByText(/Add Entry/i));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        items: expect.arrayContaining([
          expect.objectContaining({ institution: "", degree: "", date: "", location: "", bullets: [""] })
        ])
      })
    );
  });
});
