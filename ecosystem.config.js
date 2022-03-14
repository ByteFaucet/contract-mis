module.exports = {
  apps: [
    {
      name: 'webapp',
      script: 'npm run serve',
    },
    {
      name: 'db-studio',
      script: 'npx prisma studio --browser none',
    },
  ],
};
