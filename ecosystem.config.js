module.exports = {
  apps: [
    {
      name: 'webapp',
      script: 'npm',
      args: 'start',
    },
    {
      name: 'db-studio',
      script: 'npx prisma studio --browser none',
    },
  ],
};
