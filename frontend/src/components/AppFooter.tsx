import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { getBackendBuild } from "../api/version";
import type { BackendBuild } from "../api/version";

const APP_NAME = "Task Notes";

const footerStyle: CSSProperties = {
  fontSize: "0.875rem",
  color: "#5f5f5f",
  marginTop: "1.5rem",
};

function AppFooter() {
  const [build, setBuild] = useState<BackendBuild | null>(null);

  useEffect(() => {
    let isMounted = true;

    // Loading and failure both leave the build null: the footer then shows
    // the app name alone, never a placeholder.
    getBackendBuild()
      .then((backendBuild) => {
        if (isMounted) {
          setBuild(backendBuild);
        }
      })
      .catch(() => {
        if (isMounted) {
          setBuild(null);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <footer data-testid="app-footer" style={footerStyle}>
      {APP_NAME}
      {build?.version ? ` v${build.version}` : null}
      {build?.version && build.commit ? ` (${build.commit})` : null}
    </footer>
  );
}

export default AppFooter;
