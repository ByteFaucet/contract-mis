/**
 * @type {import('@remix-run/dev/config').AppConfig}
 */
module.exports = {
  server: './src/server/index.ts',
  ignoredRouteFiles: ['.*'],
  devServerBroadcastDelay: 3000,
  appDirectory: 'src/client',
  assetsBuildDirectory: 'public/build',
  publicPath: '/build/',
  serverBuildPath: 'build/index.js',
  serverBuildTarget: 'node-cjs',
  devServerPort: 8002,
};
