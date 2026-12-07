import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { getBackendBuildInfo } from "../api/version";
import type { BackendBuildInfo } from "../api/version";

const APP_NAME = "Task Notes";

/** The backend sends a longer commit; the footer shows only this many characters. */
const SHORT_COMMIT_LENGTH = 7;

const footerStyle: CSSProperties = {
  fontSize: "0.875rem",
  color: "#5f5f5f",
  marginTop: "1.5rem",
};

/** Footer showing the app name, plus the backend's version and short commit once known. */
function AppFooter() {
  const [buildInfo, setBuildInfo] = useState<BackendBuildInfo | null>(null);

  useEffect(() => {
    let isMounted = true;
    getBackendBuildInfo()
      .then((resolved) => {
        if (isMounted) setBuildInfo(resolved);
      })
      .catch(() => {
        // Failure renders the app name alone, same as loading.
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const version = buildInfo?.version ?? null;
  const commit = buildInfo?.commit ?? null;

  return (
    <footer data-testid="app-footer" style={footerStyle}>
      {APP_NAME}
      {version !== null && <span data-testid="app-version"> v{version}</span>}
      {version !== null && commit !== null && (
        <span data-testid="app-commit"> ({commit.slice(0, SHORT_COMMIT_LENGTH)})</span>
      )}
    </footer>
  );
}

export default AppFooter;
