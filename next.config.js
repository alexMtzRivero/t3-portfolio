/**
 * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation. This is especially useful
 * for Docker builds.
 */
import "./src/env.js";
import createNextIntlPlugin from 'next-intl/plugin';
/** @type {import("next").NextConfig} */

const config = {
    // output: 'export', // Commented out to enable API routes
    trailingSlash: true,
    images: {
      unoptimized: true,
    },
    typescript: {
      ignoreBuildErrors: true,
    },
    eslint: {
      ignoreDuringBuilds: true,
    },
};
const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');
export default withNextIntl(config);

