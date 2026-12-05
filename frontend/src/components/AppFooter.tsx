import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { getBackendVersion, UNKNOWN_BACKEND_VERSION } from "../api/version";

const APP_NAME = "Task Notes";

const footerStyle: CSSProperties = {
  fontSize: "0.875rem",
  color: "#5f5f5f",
  marginTop: "1.5rem",
};

function AppFooter() {
  // Null covers pending, failed and unknown alike: the footer then shows the
  // app name alone, never a placeholder or the word "unknown".
  const [version, setVersion] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    getBackendVersion()
      .then((backendVersion) => {
        if (isMounted && backendVersion !== UNKNOWN_BACKEND_VERSION) {
          setVersion(backendVersion);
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
      {version !== null ? ` v${version}` : null}
    </footer>
  );
}

export default AppFooter;
