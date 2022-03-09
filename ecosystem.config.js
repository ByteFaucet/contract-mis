module.exports = {
  apps: [
    {
      name: 'webapp',
      script: 'node -r esbuild-register ./src/server',
    },
    {
      name: 'db-studio',
      script: 'npx prisma studio --browser none',
    },
  ],
};
