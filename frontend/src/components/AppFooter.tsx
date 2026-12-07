import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { getAppVersion } from "../api/version";
import type { AppVersionInfo } from "../api/version";

const APP_NAME = "Task Notes";

const footerStyle: CSSProperties = {
  fontSize: "0.875rem",
  color: "#5f5f5f",
  marginTop: "1.5rem",
};

function AppFooter() {
  // Null while loading and after a failure: both show the app name only.
  const [info, setInfo] = useState<AppVersionInfo | null>(null);

  useEffect(() => {
    let isMounted = true;

    getAppVersion()
      .then((appInfo) => {
        if (isMounted) {
          setInfo(appInfo);
        }
      })
      .catch(() => {
        // The footer degrades to the app name; there is nothing to show or retry.
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <footer data-testid="app-footer" style={footerStyle}>
      {APP_NAME}
      {info && <span data-testid="app-version"> v{info.version}</span>}
      {info?.commit && <span data-testid="app-commit"> ({info.commit})</span>}
    </footer>
  );
}

export default AppFooter;
