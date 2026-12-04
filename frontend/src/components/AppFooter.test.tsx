import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import AppFooter from "./AppFooter";
import { fetchAppVersion } from "../api/version";

vi.mock("../api/version", () => ({
  fetchAppVersion: vi.fn(),
}));

const fetchAppVersionMock = vi.mocked(fetchAppVersion);

describe("AppFooter", () => {
  beforeEach(() => {
    fetchAppVersionMock.mockReset();
  });

  it("renders the version fetched from the backend", async () => {
    fetchAppVersionMock.mockResolvedValue({ version: "9.8.7", commit: null });
    render(<AppFooter />);

    await waitFor(() =>
      expect(screen.getByTestId("app-footer")).toHaveTextContent(
        "Task Notes v9.8.7",
      ),
    );
    expect(screen.getByTestId("app-footer-version")).toBeInTheDocument();
  });

  it("shows the first 7 characters of the commit next to the version", async () => {
    fetchAppVersionMock.mockResolvedValue({ version: "9.8.7", commit: "1b2117a" });
    render(<AppFooter />);

    await waitFor(() =>
      expect(screen.getByTestId("app-footer").textContent).toBe(
        "Task Notes v9.8.7 (1b2117a)",
      ),
    );
    expect(screen.getByTestId("app-footer-commit")).toHaveTextContent("1b2117a");
  });

  it("shows the version alone when the commit is missing, blank or unknown", async () => {
    fetchAppVersionMock.mockResolvedValue({ version: "9.8.7", commit: null });
    render(<AppFooter />);

    await waitFor(() =>
      expect(screen.getByTestId("app-footer").textContent).toBe(
        "Task Notes v9.8.7",
      ),
    );
    expect(screen.queryByTestId("app-footer-commit")).not.toBeInTheDocument();
  });

  it("renders only the app name when the version cannot be resolved", async () => {
    fetchAppVersionMock.mockResolvedValue(null);
    render(<AppFooter />);

    await waitFor(() => expect(fetchAppVersionMock).toHaveBeenCalledTimes(1));
    const footer = screen.getByTestId("app-footer");
    expect(footer.textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-footer-version")).not.toBeInTheDocument();
  });

  it("renders only the app name while the version is loading", () => {
    fetchAppVersionMock.mockReturnValue(new Promise(() => {}));
    render(<AppFooter />);

    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-footer-version")).not.toBeInTheDocument();
  });

  it("is exposed as the contentinfo landmark and carries the app-footer test id", async () => {
    fetchAppVersionMock.mockResolvedValue(null);
    render(<AppFooter />);

    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveAttribute("data-testid", "app-footer");
    await waitFor(() => expect(fetchAppVersionMock).toHaveBeenCalledTimes(1));
  });
});
