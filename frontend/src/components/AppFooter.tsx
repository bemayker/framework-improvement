import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { fetchBackendVersion } from "../api/version";
import type { BackendVersion } from "../api/version";

const APP_NAME = "Task Notes";
const SHORT_COMMIT_LENGTH = 7;

const footerStyle: CSSProperties = {
  fontSize: "0.875rem",
  color: "#5f5f5f",
  marginTop: "1.5rem",
};

function AppFooter() {
  // null covers both "still loading" and "could not be resolved": the footer
  // reads the bare app name in either case.
  const [version, setVersion] = useState<BackendVersion | null>(null);

  useEffect(() => {
    let isMounted = true;

    fetchBackendVersion().then((resolved) => {
      if (isMounted) {
        setVersion(resolved);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <footer data-testid="app-footer" style={footerStyle}>
      {version === null ? APP_NAME : `${APP_NAME} v${version.version}`}
      {version?.commit != null && (
        <>
          {" ("}
          <span data-testid="app-footer-commit">
            {version.commit.slice(0, SHORT_COMMIT_LENGTH)}
          </span>
          {")"}
        </>
      )}
    </footer>
  );
}

export default AppFooter;
