/** PM2 process file — run from repository root after building backend & worker (`npm run build`). */
module.exports = {
  apps: [
    {
      name: 'email-api',
      cwd: './backend',
      script: 'dist/server.js',
      instances: 'max',
      exec_mode: 'cluster',
      env: { NODE_ENV: 'production' },
    },
    {
      name: 'email-worker',
      cwd: './worker',
      script: 'dist/index.js',
      instances: 2,
      exec_mode: 'cluster',
      env: { NODE_ENV: 'production' },
    },
  ],
};
