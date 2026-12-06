import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { getBackendVersion } from "../api/version";

const APP_NAME = "Task Notes";

// The backend answers "unknown" when its package metadata is missing; that means
// the version could not be resolved, so the footer renders without it.
const BACKEND_UNKNOWN_VERSION = "unknown";

const footerStyle: CSSProperties = {
  fontSize: "0.875rem",
  color: "#5f5f5f",
  marginTop: "1.5rem",
};

function AppFooter() {
  const [version, setVersion] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    getBackendVersion()
      .then((reported) => {
        const trimmed = reported.trim();
        if (isMounted && trimmed !== "" && trimmed !== BACKEND_UNKNOWN_VERSION) {
          setVersion(trimmed);
        }
      })
      // Loading and failure read the same on purpose: the footer stays "Task Notes".
      .catch(() => undefined);

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <footer data-testid="app-footer" style={footerStyle}>
      {version === null ? (
        APP_NAME
      ) : (
        <>
          {APP_NAME} <span data-testid="app-version">v{version}</span>
        </>
      )}
    </footer>
  );
}

export default AppFooter;
