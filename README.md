# Ranvedix examples

Small, dependency-free Node.js examples for the [Ranvedix](https://ranvedix.com) Platform API:
offer the official WhatsApp Cloud API to your own customers without becoming a Meta partner yourself.

Ranvedix is a Meta Tech Provider. It onboards WhatsApp numbers through Embedded Signup (including
Coexistence with the WhatsApp Business app), routes messages from Meta straight to your server with
Webhook Override, and monitors quality, messaging limits, templates and the Coexistence check-in.
It never receives or stores message content.

## What is here

| File | What it does |
|---|---|
| `onboard.mjs` | Creates a tenant (one of your customers) and a co-branded WhatsApp signup link for it |
| `webhook-server.mjs` | Receives signed Ranvedix lifecycle webhooks (`connection.live`, `quality.changed`, ...) |
| `verify.mjs` | Checks the `X-Ranvedix-Signature-256` header (HMAC-SHA256 over `timestamp.body`, 5 minute tolerance) |

Requires Node.js 18 or newer. No packages to install.

## Try it with a test key

Test keys (`rvdx_test_...`) simulate tenants, signups and lifecycle events with no real number and no
charge. Create one under **Settings > Platform API** during the free trial.

```bash
export RANVEDIX_API_KEY=rvdx_test_...
export WEBHOOK_URL=https://your-app.com/webhooks/whatsapp   # where Meta sends this customer's messages
export VERIFY_TOKEN=$(openssl rand -hex 16)
node onboard.mjs "Bella Salon" acct_771
```

Open the printed link, pick an outcome, and the webhook server receives the events:

```bash
RANVEDIX_SIGNING_SECRET=... node webhook-server.mjs
npm test   # signature check tests
```

## Docs

- [Platform API reference](https://ranvedix.com/docs/platform-api) and the [OpenAPI spec](https://api.ranvedix.com/v1/openapi.json)
- [Lifecycle webhooks](https://ranvedix.com/docs/lifecycle-webhooks) and [test mode](https://ranvedix.com/docs/test-mode)
- Guides: [WhatsApp API for SaaS platforms](https://ranvedix.com/guides/whatsapp-api-for-saas-platforms), [Coexistence](https://ranvedix.com/guides/whatsapp-coexistence), [Webhook Override](https://ranvedix.com/guides/whatsapp-webhook-override), [template approval](https://ranvedix.com/guides/whatsapp-template-approval)
- [WhatsApp error code reference](https://ranvedix.com/errors)

Questions: hello@ranvedix.com

## License

MIT
