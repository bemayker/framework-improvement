// The version comes from the backend at runtime (TEST-08), so a frontend built
// against an older backend still shows what is actually running. Until it
// resolves, and whenever it cannot, the footer shows the app name alone.
import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { fetchBackendVersion } from "../api/version";

const APP_NAME = "Task Notes";

const footerStyle: CSSProperties = {
  fontSize: "0.875rem",
  color: "#5f5f5f",
  marginTop: "1.5rem",
};

type VersionState =
  | { state: "loading" }
  | { state: "resolved"; version: string; commit: string | null }
  | { state: "unavailable" };

function AppFooter() {
  const [versionState, setVersionState] = useState<VersionState>({
    state: "loading",
  });

  useEffect(() => {
    let isMounted = true;

    fetchBackendVersion()
      .then(({ version, commit }) => {
        if (isMounted) setVersionState({ state: "resolved", version, commit });
      })
      .catch(() => {
        if (isMounted) setVersionState({ state: "unavailable" });
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <footer
      data-testid="app-footer"
      data-version-state={versionState.state}
      style={footerStyle}
    >
      {APP_NAME}
      {versionState.state === "resolved" ? ` v${versionState.version}` : null}
      {versionState.state === "resolved" && versionState.commit !== null ? (
        <span data-testid="app-footer-commit"> ({versionState.commit})</span>
      ) : null}
    </footer>
  );
}

export default AppFooter;
