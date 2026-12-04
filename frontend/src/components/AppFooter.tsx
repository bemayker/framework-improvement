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
  const [backend, setBackend] = useState<BackendVersion | null>(null);

  useEffect(() => {
    let isMounted = true;

    // A failed or unusable version leaves the footer on the app name alone.
    fetchBackendVersion()
      .then((backendVersion) => {
        if (isMounted) {
          setBackend(backendVersion);
        }
      })
      .catch(() => undefined);

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <footer data-testid="app-footer" style={footerStyle}>
      {APP_NAME}
      {backend !== null && ` v${backend.version}`}
      {backend?.commit != null && (
        <>
          {" "}
          <span data-testid="app-footer-commit">
            ({backend.commit.slice(0, SHORT_COMMIT_LENGTH)})
          </span>
        </>
      )}
    </footer>
  );
}

export default AppFooter;
