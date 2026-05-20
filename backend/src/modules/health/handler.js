// Module help reference: lightweight health endpoint.
// Migration idea: convert to controller/service in Node framework.

const healthHandler = (res) => {
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ status: "ok" }));
}


export default healthHandler;