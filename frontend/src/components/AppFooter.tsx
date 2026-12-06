import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { fetchAppVersion } from "../api/version";

const APP_NAME = "Task Notes";

const footerStyle: CSSProperties = {
  fontSize: "0.875rem",
  color: "#5f5f5f",
  marginTop: "1.5rem",
};

/** Page footer: the app name, plus the backend's version once it has resolved. */
function AppFooter() {
  const [version, setVersion] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    fetchAppVersion().then((resolved) => {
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
      {APP_NAME}
      {version !== null && (
        <>
          {" v"}
          <span data-testid="app-version">{version}</span>
        </>
      )}
    </footer>
  );
}

export default AppFooter;
