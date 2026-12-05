import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { getBackendBuildInfo } from "../api/version";
import type { BackendBuildInfo } from "../api/version";

const APP_NAME = "Task Notes";
const COMMIT_DISPLAY_LENGTH = 7;

const footerStyle: CSSProperties = {
  fontSize: "0.875rem",
  color: "#5f5f5f",
  marginTop: "1.5rem",
};

function AppFooter() {
  const [buildInfo, setBuildInfo] = useState<BackendBuildInfo | null>(null);

  useEffect(() => {
    let isMounted = true;

    // Loading and failure look the same on purpose: the footer shows the app
    // name alone rather than a placeholder that claims a version it lacks. The
    // commit follows the same rule and only ever appears next to a version.
    getBackendBuildInfo()
      .then((resolved) => {
        if (isMounted) {
          setBuildInfo(resolved);
        }
      })
      .catch(() => {
        if (isMounted) {
          setBuildInfo(null);
        }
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
      {version && <span data-testid="app-footer-version"> v{version}</span>}
      {version && commit && (
        <span data-testid="app-footer-commit">
          {" "}
          ({commit.slice(0, COMMIT_DISPLAY_LENGTH)})
        </span>
      )}
    </footer>
  );
}

export default AppFooter;
