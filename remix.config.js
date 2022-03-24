/**
 * @type {import('@remix-run/dev/config').AppConfig}
 */

const PRODUCTION_SERVER =
  process.env.NODE_ENV === 'production'
    ? {
        server: './src/server/index.ts',
      }
    : {};

module.exports = {
  ...PRODUCTION_SERVER,
  ignoredRouteFiles: ['.*'],
  devServerBroadcastDelay: 2000,
  appDirectory: 'src/app',
  assetsBuildDirectory: 'public/build',
  publicPath: '/build/',
  serverBuildPath: 'build/index.js',
  serverBuildTarget: 'node-cjs',
  devServerPort: 8002,
};
