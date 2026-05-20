// Module help reference: returns project phase information.
// Migration idea: convert to typed API route with service layer.

const statusHandler = (res) =>  {
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(
    JSON.stringify({
      phase: "base",
      next: "migrate frontend to React/Next and backend to structured Node stack"
    })
  );
}

export default statusHandler;