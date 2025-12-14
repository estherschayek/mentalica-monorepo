const { register } = require("./metrics");
const http = require("http");

http.createServer(async (req, res) => {
  if (req.url === "/metrics") {
    res.setHeader("Content-Type", register.contentType);
    res.end(await register.metrics());
  } else {
    res.statusCode = 404;
    res.end("Not Found");
  }
}).listen(9101, () => console.log("[metrics] Worker metrics running on :9101"));
