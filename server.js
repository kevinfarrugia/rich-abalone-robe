const { createHash } = require("crypto");
const path = require("path");
const fs = require("fs");
const Handlebars = require("handlebars");

const { delay } = require("./utils");

/** start: configure fastify **/
const fastify = require("fastify")({
  logger: false,
});

fastify.register(require("@fastify/static"), {
  root: path.join(__dirname, "public"),
});

fastify.register(require("@fastify/view"), {
  engine: {
    handlebars: Handlebars,
  },
});

// create a proxy to direct requests to /images to cdn.glitch.global
fastify.register(require("@fastify/http-proxy"), {
  upstream: "https://cdn.glitch.global/defc60de-91f4-447a-9dff-27d7d89d2a91/",
  prefix: "/images",
  disableCache: true,
  
  // add a 200 millisecond delay
  preHandler: async function (_req, reply, next) {
    await delay(200);    
    next();
  },
  
  replyOptions: {
    rewriteHeaders: (headers, request) => ({
      ...headers,
      "content-type": "application/octet-stream"
    })
  }
});
/** end: configure fastly **/

fastify.get("/", function (request, reply) {
  let params = {};

  reply.header("content-security-policy", "img-src 'self' data:; connect-src 'none'")
  reply.view("/src/pages/index.hbs", params);
  return reply;
});


// start the fastify server
fastify.listen(
  { port: process.env.PORT, host: "0.0.0.0" },
  function (err, address) {
    if (err) {
      fastify.log.error(err);
      process.exit(1);
    }
    console.log(`Your app is listening on ${address}`);
    fastify.log.info(`server listening on ${address}`);
  }
);
