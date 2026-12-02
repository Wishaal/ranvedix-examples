// Create a tenant (one of your customers) and a co-branded WhatsApp signup link for it.
// Docs: https://ranvedix.com/docs/platform-api
//
//   RANVEDIX_API_KEY=rvdx_test_... WEBHOOK_URL=https://your-app.com/webhooks/whatsapp \
//   VERIFY_TOKEN=some-random-string node onboard.mjs "Bella Salon" acct_771
//
// With a test key (rvdx_test_...) nothing real happens: the response has a signup_url where
// you pick the outcome, and Ranvedix sends the same lifecycle webhooks as a real signup.

const API = process.env.RANVEDIX_API_URL ?? "https://api.ranvedix.com/v1";
const KEY = process.env.RANVEDIX_API_KEY;
if (!KEY) throw new Error("Set RANVEDIX_API_KEY (Settings > Platform API in the Ranvedix dashboard)");

async function api(method, path, body) {
  const res = await fetch(API + path, {
    method,
    headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status}: ${JSON.stringify(data)}`);
  return data;
}

const [name = "Bella Salon", externalRef = "acct_771"] = process.argv.slice(2);

// 1. A tenant groups the WhatsApp numbers of one of your customers.
const tenant = await api("POST", "/tenants", { name, external_ref: externalRef });
console.log("tenant", tenant.id);

// 2. A signup link in your branding. Messages for numbers connected through it go
//    straight from Meta to WEBHOOK_URL; Ranvedix never sees message content.
const link = await api("POST", `/tenants/${tenant.id}/onboarding-link`, {
  webhook_url: process.env.WEBHOOK_URL,
  verify_token: process.env.VERIFY_TOKEN,
  expires_in_days: 7,
});
console.log("send this link to your customer:", link.url ?? link.signup_url);
