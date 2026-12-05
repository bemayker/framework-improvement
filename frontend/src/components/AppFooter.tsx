import { useEffect, useState, type CSSProperties } from "react";
import { fetchBackendVersion, type BackendVersion } from "../api/version";

const APP_NAME = "Task Notes";
// Display rule: the footer shows a short commit, whatever length the backend serves.
const SHORT_COMMIT_LENGTH = 7;

const footerStyle: CSSProperties = {
  fontSize: "0.875rem",
  color: "#5f5f5f",
  marginTop: "1.5rem",
};

function AppFooter() {
  const [backendVersion, setBackendVersion] = useState<BackendVersion | null>(
    null,
  );

  useEffect(() => {
    let isMounted = true;

    fetchBackendVersion()
      .then((result) => {
        if (isMounted) {
          setBackendVersion(result);
        }
      })
      .catch(() => {
        // While loading and on failure the footer shows the app name alone,
        // so it never flashes a placeholder or collapses to blank.
        if (isMounted) {
          setBackendVersion(null);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <footer data-testid="app-footer" style={footerStyle}>
      {APP_NAME}
      {backendVersion !== null && (
        <span data-testid="app-footer-version"> v{backendVersion.version}</span>
      )}
      {backendVersion?.commit != null && (
        <span data-testid="app-footer-commit">
          {` (${backendVersion.commit.slice(0, SHORT_COMMIT_LENGTH)})`}
        </span>
      )}
    </footer>
  );
}

export default AppFooter;
