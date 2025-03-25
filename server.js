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
/** end: configure fastly **/

fastify.get("/", function (request, reply) {
  let params = {};

  reply.view("/src/pages/index.hbs", params);
  return reply;
});

fastify.get("/page-a", function (request, reply) {
  let params = {
    title: "Page A",
    id: request?.query?.id || "N/A"
  };

  reply.view("/src/pages/page.hbs", params);
  return reply;
});

fastify.get("/page-b", function (request, reply) {
  let params = {
    title: "Page B",
    id: request?.query?.id || "N/A"
  };

  reply.header(`No-Vary-Search`, `params=("id")`);
  reply.view("/src/pages/page.hbs", params);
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
