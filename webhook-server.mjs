// Receive Ranvedix lifecycle webhooks (connection.live, quality.changed, heartbeat.expiring, ...).
// No dependencies: plain node:http.
//
//   RANVEDIX_SIGNING_SECRET=... node webhook-server.mjs
//
// Set the URL (https://your-app.com/webhooks/ranvedix) and secret under Settings > Platform API.
import http from "node:http";
import { isValid } from "./verify.mjs";

const SECRET = process.env.RANVEDIX_SIGNING_SECRET;
const PORT = Number(process.env.PORT ?? 3000);

http
  .createServer((req, res) => {
    if (req.method !== "POST" || req.url !== "/webhooks/ranvedix") return res.writeHead(404).end();
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString();
      const ok = isValid(raw, req.headers["x-ranvedix-timestamp"], req.headers["x-ranvedix-signature-256"], SECRET);
      if (!ok) return res.writeHead(401).end("bad signature");
      const event = JSON.parse(raw);
      // Test-mode events are signed with the same secret: check livemode before acting.
      console.log(event.livemode ? "live" : "test", event.type, event.payload);
      res.writeHead(200).end();
    });
  })
  .listen(PORT, () => console.log(`listening on :${PORT}/webhooks/ranvedix`));
