/**
 * @type {import('@remix-run/dev/config').AppConfig}
 */
module.exports = {
  appDirectory: 'src/client',
  assetsBuildDirectory: 'public/build',
  publicPath: '/build/',
  serverBuildPath: 'dist/index.js',
  ignoredRouteFiles: ['.*'],
  serverBuildTarget: 'node-cjs',
};
