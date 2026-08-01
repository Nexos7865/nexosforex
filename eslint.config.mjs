import { defineConfig, globalIgnores } from "eslint/config";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  // Keep the starter on the flat config export that actually runs under the pinned ESLint/Next toolchain.
  ...nextCoreWebVitals,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
  {
    rules: {
      // The React 19 plugin flags standard data-fetching effects bodies as
      // "cascading renders". This pattern (call setState inside an effect
      // that runs once on mount) is intentional and safe here.
      "react-hooks/set-state-in-effect": "off",
    },
  },
]);
