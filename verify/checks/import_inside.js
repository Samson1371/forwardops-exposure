// import_inside.js - time GET /_test/export and POST /_test/import from inside the container (no port forward).
//   docker exec -i <container> node - <port> <rounds> < verify/checks/import_inside.js
// Diagnostic only: separates the service's own time from the client's transfer time.
const [port, rounds] = [process.argv[2], Number(process.argv[3] || 5)];
const base = `http://127.0.0.1:${port}`;
(async () => {
  const h = {};
  let t = performance.now();
  const ex = await fetch(`${base}/_test/export`, { headers: h });
  const doc = await ex.text();
  console.log(`export ${ex.status} ${(performance.now() - t).toFixed(0)} ms ${doc.length} bytes`);
  for (let i = 0; i < rounds; i++) {
    t = performance.now();
    const r = await fetch(`${base}/_test/import`, { method: "POST", headers: { ...h, "Content-Type": "application/json" }, body: doc });
    await r.text();
    console.log(`import ${r.status} ${(performance.now() - t).toFixed(0)} ms`);
  }
})();
