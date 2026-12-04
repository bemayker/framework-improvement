// The version is fetched from the backend at runtime, not bundled, so the footer
// reports the API actually being talked to even after a partial deploy.
import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { fetchAppVersion } from "../api/version";
import type { AppVersion } from "../api/version";

const APP_NAME = "Task Notes";

const footerStyle: CSSProperties = {
  fontSize: "0.875rem",
  color: "#5f5f5f",
  marginTop: "1.5rem",
};

function AppFooter() {
  const [appVersion, setAppVersion] = useState<AppVersion | null>(null);

  useEffect(() => {
    let isMounted = true;
    void fetchAppVersion().then((resolved) => {
      if (isMounted) {
        setAppVersion(resolved);
      }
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
