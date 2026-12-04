import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { fetchVersion } from "../api/version";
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

    // Loading and failure both leave the version null, so the footer reads
    // just the app name until (and unless) the backend answers.
    fetchVersion().then((resolved) => {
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
      {appVersion !== null && <span data-testid="app-version"> v{appVersion.version}</span>}
      {appVersion?.commit != null && <span data-testid="app-commit"> ({appVersion.commit})</span>}
    </footer>
  );
}

export default AppFooter;
