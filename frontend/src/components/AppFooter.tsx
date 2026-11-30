import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { getAppVersion } from "../api/version";
import type { AppVersion } from "../api/version";

const APP_NAME = "Task Notes";

const footerStyle: CSSProperties = {
  fontSize: "0.875rem",
  color: "#5f5f5f",
  marginTop: "1.5rem",
};

function AppFooter() {
  // null covers both loading and failure: the footer then shows the app name alone.
  const [appVersion, setAppVersion] = useState<AppVersion | null>(null);

  useEffect(() => {
    let isMounted = true;
    getAppVersion()
      .then((resolved) => {
        if (isMounted) {
          setAppVersion(resolved);
        }
      })
      .catch(() => {
        // An unresolved version is a valid state, not an error to surface.
      });
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <footer data-testid="app-footer" style={footerStyle}>
      {APP_NAME}
      {appVersion !== null && (
        <span data-testid="app-footer-version"> v{appVersion.version}</span>
      )}
      {appVersion?.commit != null && (
        <span data-testid="app-footer-commit"> ({appVersion.commit})</span>
      )}
    </footer>
  );
}

export default AppFooter;
