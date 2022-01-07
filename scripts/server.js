const express = require('express');
const { createRequestHandler } = require('@remix-run/express');

const app = express();

// (loading static assets)
app.use(
  express.static(`${process.cwd()}/public`, {
    maxAge: '1w',
  })
);

// needs to handle all verbs (GET, POST, etc.)
app.all(
  '*',
  createRequestHandler({
    // `remix build` and `remix dev` output files to a build directory, you need
    // to pass that build to the request handler
    build: require(`${process.cwd()}/build`),

    // return anything you want here to be available as `context` in your
    // loaders and actions. This is where you can bridge the gap between Remix
    // and your server
    getLoadContext(req, res) {
      console.log('[Requesting URL]: ', req.url);
      return {};
    },
  })
);

app.listen(3000);
