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

  it("renders the first 7 characters of the build commit next to the version", async () => {
    fetchAppVersionMock.mockResolvedValue({ version: "9.8.7-test", commit: "0123456789ab" });

    render(<AppFooter />);

    await waitFor(() =>
      expect(screen.getByTestId("app-commit")).toHaveTextContent("0123456"),
    );
    expect(screen.getByTestId("app-version")).toHaveTextContent("9.8.7-test");
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes v9.8.7-test (0123456)");
  });

  it("renders the version alone when the build commit is unavailable", async () => {
    fetchAppVersionMock.mockResolvedValue({ version: "9.8.7-test", commit: null });

    render(<AppFooter />);

    await waitFor(() =>
      expect(screen.getByTestId("app-version")).toHaveTextContent("9.8.7-test"),
    );
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes v9.8.7-test");
    expect(screen.queryByTestId("app-commit")).not.toBeInTheDocument();
  });

  it("renders exactly the app name when the version cannot be resolved", async () => {
    fetchAppVersionMock.mockResolvedValue(null);

    render(<AppFooter />);

    await waitFor(() => expect(fetchAppVersionMock).toHaveBeenCalledTimes(1));
    await Promise.resolve();
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-version")).not.toBeInTheDocument();
    expect(screen.queryByTestId("app-commit")).not.toBeInTheDocument();
  });

  it("renders exactly the app name while the version is loading", () => {
    fetchAppVersionMock.mockReturnValue(new Promise(() => {}));

    render(<AppFooter />);

    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-version")).not.toBeInTheDocument();
    expect(screen.queryByTestId("app-commit")).not.toBeInTheDocument();
  });

  it("is exposed as the contentinfo landmark and carries the app-footer test id", () => {
    fetchAppVersionMock.mockResolvedValue(null);

    render(<AppFooter />);

    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveAttribute("data-testid", "app-footer");
  });
});
