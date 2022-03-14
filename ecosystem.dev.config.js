module.exports = {
  apps: [
    // Application Configuration
    {
      name: 'Server',
      script: 'npm run dev:node',
      watch: ['./build/index.js', './.env'],
      env: {
        NODE_ENV: process.env.NODE_ENV ?? 'development',
      },
    },
    {
      name: 'Remix',
      script: 'npm run dev:remix',
      ignore_watch: ['.'],
      env: {
        NODE_ENV: process.env.NODE_ENV ?? 'development',
      },
    },
    {
      name: 'TailwindCSS',
      script: 'npm run dev:css',
      autorestart: false,
      watch: [
        './tailwind.config.js',
        './src/client/**/*.ts',
        './src/client/**/*.tsx',
        './src/client/styles/core/tailwind.css',
      ],
      env: {
        NODE_ENV: process.env.NODE_ENV ?? 'development',
      },
    },

    // Mail Configuration
    {
      name: 'Mail CSS Generation And Injection',
      script: 'npm run build:mail',
      autorestart: false,
      watch: [
        './tailwind.config.mail.js',
        './src/templates/core/**/*.hbs',
        './src/templates/core/**/*.txt',
        './src/client/styles/core/mail.css',
      ],
    },
    // Prisma Studio Configuration
    {
      name: 'db-studio',
      script: 'npx prisma studio --browser none',
      ignore_watch: ['.'],
      env: {
        NODE_ENV: process.env.NODE_ENV ?? 'development',
      },
    },
  ],
};
