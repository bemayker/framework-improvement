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
  // Null covers both "still loading" and "could not resolve": the footer reads
  // just the app name in either case, so there is one absent path.
  const [backend, setBackend] = useState<BackendVersion | null>(null);

  useEffect(() => {
    let isMounted = true;
    fetchBackendVersion().then((resolved) => {
      if (isMounted) {
        setBackend(resolved);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <footer data-testid="app-footer" style={footerStyle}>
      {APP_NAME}
      {backend !== null && (
        <span data-testid="app-footer-version"> v{backend.version}</span>
      )}
      {backend?.commit != null && (
        <span data-testid="app-footer-commit">
          {` (${backend.commit.slice(0, SHORT_COMMIT_LENGTH)})`}
        </span>
      )}
    </footer>
  );
}

export default AppFooter;
