const { createRequestHandler } = require('@remix-run/vercel');

// (note): For making it work for vercel preview deployments
// but uses the express server for staging and production deployments

module.exports = createRequestHandler({
  build: require('../server/build'),
});
