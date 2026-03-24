import { render, screen, waitFor } from "@testing-library/react";
import DashboardPage from "../page";
import { vi, describe, it, expect, beforeEach } from "vitest";
import { fetchWithAuth } from "@/lib/api";

// Mock dependencies
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/lib/api", () => ({
  fetchWithAuth: vi.fn(),
}));

vi.mock("@/components/Navbar", () => ({
  Navbar: () => <div data-testid="navbar" />,
}));

describe("DashboardPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders loading state initially and then shows resumes", async () => {
    const mockResumes = [
      { id: 1, title: "Resume 1", updated_at: "2024-03-23" },
      { id: 2, title: "Resume 2", updated_at: "2024-03-23" },
    ];

    (fetchWithAuth as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResumes,
    });

    render(<DashboardPage />);

    // Check loading state
    expect(screen.getByText(/Loading your masterpieces/i)).toBeInTheDocument();

    // Wait for resumes to load
    await waitFor(() => {
      expect(screen.getByText("Resume 1")).toBeInTheDocument();
      expect(screen.getByText("Resume 2")).toBeInTheDocument();
    });

    expect(fetchWithAuth).toHaveBeenCalledWith("/api/resumes");
  });

  it("shows empty state when no resumes are found", async () => {
    (fetchWithAuth as any).mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    });

    render(<DashboardPage />);

    await waitFor(() => {
      expect(screen.getByText(/No resumes found/i)).toBeInTheDocument();
    });
  });

  it("handles fetch failure gracefully", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    (fetchWithAuth as any).mockResolvedValueOnce({
      ok: false,
    });

    render(<DashboardPage />);

    await waitFor(() => {
      // Should stop loading even on failure
      expect(screen.queryByText(/Loading your masterpieces/i)).not.toBeInTheDocument();
      expect(screen.getByText(/No resumes found/i)).toBeInTheDocument();
    });

    expect(consoleSpy).toHaveBeenCalledWith("Failed to fetch resumes");
    consoleSpy.mockRestore();
  });

  it("handles resume deletion", async () => {
    const mockResumes = [
      { id: 1, title: "Resume 1", updated_at: "2024-03-23" },
    ];

    (fetchWithAuth as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResumes,
    });

    (fetchWithAuth as any).mockResolvedValueOnce({ ok: true }); // Delete response

    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);

    render(<DashboardPage />);

    await waitFor(() => {
      expect(screen.getByText("Resume 1")).toBeInTheDocument();
    });

    const deleteBtn = screen.getByTitle("Delete Resume");
    deleteBtn.click();

    expect(confirmSpy).toHaveBeenCalled();
    
    await waitFor(() => {
      expect(screen.queryByText("Resume 1")).not.toBeInTheDocument();
    });
    
    expect(fetchWithAuth).toHaveBeenCalledWith("/api/resumes/1", { method: "DELETE" });
    confirmSpy.mockRestore();
  });
});
