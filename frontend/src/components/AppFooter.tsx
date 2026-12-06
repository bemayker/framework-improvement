import { useEffect, useState, type CSSProperties } from "react";
import { fetchBackendVersion, type BackendVersion } from "../api/version";

const APP_NAME = "Task Notes";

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
      .then((fetched) => {
        if (isMounted) {
          setBackendVersion(fetched);
        }
      })
      .catch(() => {
        // An unreachable or malformed version answer leaves the footer on the
        // app name alone, the same as while the request is pending.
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
      {backendVersion?.version != null && (
        <span data-testid="app-footer-version"> v{backendVersion.version}</span>
      )}
      {backendVersion?.version != null && backendVersion.commit !== null && (
        <span data-testid="app-footer-commit"> ({backendVersion.commit})</span>
      )}
    </footer>
  );
}

export default AppFooter;
