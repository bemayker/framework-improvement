import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import AppFooter from "./AppFooter";
import { getBackendVersion } from "../api/version";
import { version as packageVersion } from "../../package.json";

vi.mock("../api/version", () => ({
  getBackendVersion: vi.fn(),
}));

const getBackendVersionMock = vi.mocked(getBackendVersion);

describe("AppFooter", () => {
  beforeEach(() => {
    getBackendVersionMock.mockReset();
  });

  it("renders the backend version once GET /api/version resolves", async () => {
    getBackendVersionMock.mockResolvedValue("7.8.9");

    render(<AppFooter />);

    expect(await screen.findByTestId("app-version")).toHaveTextContent("v7.8.9");
    expect(screen.getByTestId("app-footer")).toHaveTextContent("Task Notes v7.8.9");
  });

  it("does not render the frontend package.json version", async () => {
    getBackendVersionMock.mockResolvedValue("7.8.9");

    render(<AppFooter />);

    await screen.findByTestId("app-version");
    expect(packageVersion).not.toBe("7.8.9");
    expect(screen.getByTestId("app-footer")).not.toHaveTextContent(packageVersion);
  });

  it("reads exactly Task Notes while the version is loading", () => {
    getBackendVersionMock.mockReturnValue(new Promise(() => undefined));

    render(<AppFooter />);

    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-version")).not.toBeInTheDocument();
  });

  it("reads exactly Task Notes when the version request fails", async () => {
    getBackendVersionMock.mockRejectedValue(new Error("Loading the version failed"));

    render(<AppFooter />);

    await waitFor(() => expect(getBackendVersionMock).toHaveBeenCalledTimes(1));
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-version")).not.toBeInTheDocument();
  });

  it("reads exactly Task Notes when the backend reports the unknown sentinel", async () => {
    getBackendVersionMock.mockResolvedValue("unknown");

    render(<AppFooter />);

    await waitFor(() => expect(getBackendVersionMock).toHaveBeenCalledTimes(1));
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-version")).not.toBeInTheDocument();
  });

  it("reads exactly Task Notes when the backend returns a blank version", async () => {
    getBackendVersionMock.mockResolvedValue("   ");

    render(<AppFooter />);

    await waitFor(() => expect(getBackendVersionMock).toHaveBeenCalledTimes(1));
    expect(screen.getByTestId("app-footer").textContent).toBe("Task Notes");
    expect(screen.queryByTestId("app-version")).not.toBeInTheDocument();
  });

  it("is exposed as the contentinfo landmark and carries the app-footer test id", () => {
    getBackendVersionMock.mockReturnValue(new Promise(() => undefined));

    render(<AppFooter />);

    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveAttribute("data-testid", "app-footer");
  });
});
