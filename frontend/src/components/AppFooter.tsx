import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { getBackendVersion, UNKNOWN_BACKEND_VERSION } from "../api/version";
import type { BackendVersion } from "../api/version";

const APP_NAME = "Task Notes";
const SHORT_COMMIT_LENGTH = 7;

const footerStyle: CSSProperties = {
  fontSize: "0.875rem",
  color: "#5f5f5f",
  marginTop: "1.5rem",
};

function AppFooter() {
  // Null covers pending, failed and unknown alike: the footer then shows the
  // app name alone, never a placeholder or the word "unknown".
  const [backendVersion, setBackendVersion] = useState<BackendVersion | null>(
    null,
  );

  useEffect(() => {
    let isMounted = true;

    getBackendVersion()
      .then((resolved) => {
        if (isMounted && resolved.version !== UNKNOWN_BACKEND_VERSION) {
          setBackendVersion(resolved);
        }
      })
      .catch(() => {
        // Unresolved version: keep rendering the app name alone.
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <footer data-testid="app-footer" style={footerStyle}>
      {APP_NAME}
      {backendVersion !== null ? ` v${backendVersion.version}` : null}
      {backendVersion?.commit
        ? ` (${backendVersion.commit.slice(0, SHORT_COMMIT_LENGTH)})`
        : null}
    </footer>
  );
}

export default AppFooter;
