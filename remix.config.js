/**
 * @type {import('@remix-run/dev/config').AppConfig}
 */

module.exports = {
  server: './src/app/server/index.ts',
  ignoredRouteFiles: ['.*'],
  devServerBroadcastDelay: 2000,
  appDirectory: 'src/app',
  assetsBuildDirectory: 'public/build',
  publicPath: '/build/',
  serverBuildPath: 'build/index.js',
  serverBuildTarget: 'node-cjs',
  devServerPort: 8002,
};
