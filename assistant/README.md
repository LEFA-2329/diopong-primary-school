# Ask Diopong

The frontend lives in `dist`. The Worker calls OpenAI without exposing its API key. The site package uses `https://ask-diopong.lazylefa.workers.dev/chat` as its proposed endpoint. If the hostname changes, update the homepage and Learning Hub endpoint metadata and the two matching CSP `connect-src` directives.

## Before publishing

- Review the school facts, Sepedi answers, and handling of sensitive questions with the school. Update the privacy notice with the deployed service, data handling, and the school contact for reporting concerning replies.
- Confirm the OpenAI project has approved Zero Data Retention for the endpoints used here before enabling a deployment serving primary-school learners. The `store: false` request option does not configure organization-level retention.
- Review age-appropriate safeguards and abuse protections before launch. The Worker rejects common contact formats, moderates input and output, and limits requests per IP and per site at each Cloudflare location. These controls are not an age gate, a comprehensive personal information filter, or a global spending cap. Set a provider-side usage cap where supported.
- Deploy the Worker from this directory in the Cloudflare account that owns the workers.dev hostname. Set `OPENAI_API_KEY` as a Worker secret. Keep the two rate limit bindings configured in Wrangler. Enable `CHAT_ENABLED` only after these deployment checks are complete.
- Verify real API replies, school contact links, mobile and keyboard behavior, and error handling before merging the frontend. Conversations stay in page memory in the browser and recent turns are sent to the Worker with each question.

## Private hosted test

Protect the entire Worker URL with Cloudflare Access using a staff-only Allow policy. Keep `CHAT_ENABLED = "false"` to keep public chat disabled. Deploy the Worker and sign in at `https://ask-diopong.lazylefa.workers.dev/pilot`. Use fictional examples only. The page and same-origin chat endpoint both require a Cloudflare-authenticated request. Signed-out requests must redirect to sign-in or return 403.
