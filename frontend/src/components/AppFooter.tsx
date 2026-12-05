import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { fetchBackendVersion } from "../api/version";
import type { BackendVersion } from "../api/version";

const APP_NAME = "Task Notes";

// Short commits are the first 7 characters, the usual abbreviated form.
const SHORT_COMMIT_LENGTH = 7;

const footerStyle: CSSProperties = {
  fontSize: "0.875rem",
  color: "#5f5f5f",
  marginTop: "1.5rem",
};

function AppFooter() {
  // Null covers both loading and failure: the footer shows the app name only.
  const [backend, setBackend] = useState<BackendVersion | null>(null);

  useEffect(() => {
    let isMounted = true;

    fetchBackendVersion()
      .then((resolved) => {
        if (isMounted) {
          setBackend(resolved);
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
      {backend !== null && (
        <span data-testid="app-version"> v{backend.version}</span>
      )}
      {backend !== null && backend.commit !== null && (
        <span data-testid="app-commit">
          {" "}
          ({backend.commit.slice(0, SHORT_COMMIT_LENGTH)})
        </span>
      )}
    </footer>
  );
}

export default AppFooter;
