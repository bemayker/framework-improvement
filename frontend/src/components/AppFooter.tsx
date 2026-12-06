import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { fetchAppVersion } from "../api/version";
import type { AppVersionInfo } from "../api/version";

const APP_NAME = "Task Notes";
const COMMIT_DISPLAY_LENGTH = 7;

const footerStyle: CSSProperties = {
  fontSize: "0.875rem",
  color: "#5f5f5f",
  marginTop: "1.5rem",
};

/** Page footer: the app name, plus the backend's version once it has resolved. */
function AppFooter() {
  const [info, setInfo] = useState<AppVersionInfo | null>(null);

  useEffect(() => {
    let isMounted = true;

    fetchAppVersion().then((resolved) => {
      if (isMounted) {
        setInfo(resolved);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <footer data-testid="app-footer" style={footerStyle}>
      {APP_NAME}
      {info !== null && (
        <>
          {" v"}
          <span data-testid="app-version">{info.version}</span>
          {info.commit !== null && (
            <>
              {" ("}
              <span data-testid="app-commit">{info.commit.slice(0, COMMIT_DISPLAY_LENGTH)}</span>
              {")"}
            </>
          )}
        </>
      )}
    </footer>
  );
}

export default AppFooter;
