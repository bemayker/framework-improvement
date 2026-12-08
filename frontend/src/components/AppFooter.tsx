import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { getBackendVersion } from "../api/version";

const APP_NAME = "Task Notes";

const footerStyle: CSSProperties = {
  fontSize: "0.875rem",
  color: "#5f5f5f",
  marginTop: "1.5rem",
};

type VersionState =
  | { status: "loading" }
  | { status: "ready"; version: string; commit: string | null }
  | { status: "unavailable" };

const SHORT_COMMIT_LENGTH = 7;

// Loading shows the name alone so the footer does not flicker a placeholder on
// every page load; failure says so explicitly, because a blank footer would be
// indistinguishable from "still loading".
function footerText(state: VersionState): string {
  switch (state.status) {
    case "loading":
      return APP_NAME;
    case "ready":
      return state.commit === null
        ? `${APP_NAME} v${state.version}`
        : `${APP_NAME} v${state.version} (${state.commit.slice(0, SHORT_COMMIT_LENGTH)})`;
    case "unavailable":
      return `${APP_NAME} · version unavailable`;
  }
}

function AppFooter() {
  const [state, setState] = useState<VersionState>({ status: "loading" });

  useEffect(() => {
    let isMounted = true;
    getBackendVersion()
      .then(({ version, commit }) => {
        if (isMounted) setState({ status: "ready", version, commit });
      })
      .catch(() => {
        if (isMounted) setState({ status: "unavailable" });
      });
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <footer data-testid="app-footer" style={footerStyle}>
      {footerText(state)}
    </footer>
  );
}

export default AppFooter;
