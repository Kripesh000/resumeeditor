# Frontend Deep Dive: Professional Resume Builder

## 🚀 Tech Stack
- **Framework**: [Next.js 14+](https://nextjs.org/) (App Router, Server Components)
- **Library**: [React 18](https://reactjs.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) for utility-first layout + Vanilla CSS for premium custom styles.
- **Icons**: [Lucide React](https://lucide.dev/)
- **State Management**: React Hooks (`useState`, `useRef`, `useCallback`) & Native Context.
- **Testing**: [Vitest](https://vitest.dev/) + [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)

---

## 🏗️ Architecture & Core Components

### 1. Unified Editor Layout (`/editor/[id]/page.tsx`)
The heart of the application. It uses a dual-pane layout:
- **Left Pane**: Collapsible "Visual Content Editor" and "Template Settings."
- **Right Pane**: "Liquid" Live Preview.

**Key Optimization: Render Guarding**
To prevent "Traffic Jams" (500 errors from backend collision), the editor implements a smart throttling system using `isRendering` and `queuedRender` refs. 
- If a change is made while a PDF is already rendering, it queues the latest state.
- Once the current render finishes, it immediately triggers the queued state, ensuring the preview is always up-to-date without overwhelming the server.

### 2. Seamless Preview (`Preview.tsx`)
Implements **Double Buffering** for a premium "liquid" feel:
- When a new PDF is generating, the current PDF remains visible (at `opacity-40`).
- A subtle "Updating..." badge and centered loader overlay provide feedback.
- Once the new PDF arrives, it swaps instantly, eliminating jarring white flashes.

### 3. Visual Content Editor (`VisualEditor.tsx` & `SectionEditor.tsx`)
A highly modularized system for managing resume data:
- **Dynamic Sections**: Supports Experience, Education, Skills, Projects, and a generic **"Other"** category.
- **Rich Text Support**: Uses a custom `md_to_latex` bridge to allow bold (`**text**`) and italic (`*text*`) styling directly in the input fields.

---

## 🧪 Testing Strategy
- **Unit Tests**: Components like `Preview` have dedicated tests in `__tests__` ensuring they handle loading, error, and ready states correctly.
- **Mocks**: API calls are mocked using `vitest` to verify component behavior in isolation.

---

## 🎨 Design System
- **Premium Aesthetics**: Focused on high-fidelity, professional typography and "glassmorphism" accents (`bg-white/80`, `backdrop-blur`).
- **Smooth Interaction**: Uses CSS transitions and subtle hover effects to create a state-of-the-art editing experience.
