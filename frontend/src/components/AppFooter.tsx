import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { getBackendVersion } from "../api/version";

const APP_NAME = "Task Notes";

// The backend answers "unknown" when its package metadata is missing; that means
// the version could not be resolved, so the footer renders without it.
const BACKEND_UNKNOWN_VERSION = "unknown";

// The footer shows the short commit; the backend sends up to 12 characters.
const SHORT_COMMIT_LENGTH = 7;

type FooterBuild = { version: string; commit: string | null };

const footerStyle: CSSProperties = {
  fontSize: "0.875rem",
  color: "#5f5f5f",
  marginTop: "1.5rem",
};

function AppFooter() {
  const [build, setBuild] = useState<FooterBuild | null>(null);

  useEffect(() => {
    let isMounted = true;

    getBackendVersion()
      .then((reported) => {
        const version = reported.version.trim();
        if (!isMounted || version === "" || version === BACKEND_UNKNOWN_VERSION) {
          return;
        }
        const commit = (reported.commit ?? "").trim();
        const hasCommit = commit !== "" && commit !== BACKEND_UNKNOWN_VERSION;
        setBuild({
          version,
          commit: hasCommit ? commit.slice(0, SHORT_COMMIT_LENGTH) : null,
        });
      })
      // Loading and failure read the same on purpose: the footer stays "Task Notes".
      .catch(() => undefined);

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <footer data-testid="app-footer" style={footerStyle}>
      {build === null ? (
        APP_NAME
      ) : (
        <>
          {APP_NAME} <span data-testid="app-version">v{build.version}</span>
          {build.commit !== null && (
            <>
              {" "}
              <span data-testid="app-commit">({build.commit})</span>
            </>
          )}
        </>
      )}
    </footer>
  );
}

export default AppFooter;
