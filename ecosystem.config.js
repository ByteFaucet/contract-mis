module.exports = {
  apps: [
    {
      name: 'webapp',
      script: 'node -r esbuild-register ./src/server',
    },
  ],
};
