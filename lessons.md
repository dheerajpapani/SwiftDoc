# SwiftDoc - Lessons Learned

*(A rulebook of corrections, learnings, and patterns discovered during development. This definitive record preserves every architectural discovery made across 7 implementation phases.)*

---

- **Rule #1: High-End UI Must Be Preserved**
  - *Context:* The user specifically requested "Anthropic-level UI design" in previous iterations.
  - *Applied:* Whenever building new components (like the Dashboard or Auth screens), we must strictly adhere to the glassmorphism, deep gradients, and Framer Motion micro-animations established in the V3 update. Do not fallback to generic Tailwind components.

- **Rule #2: Programmatic Auth over OIDC Redirects**
  - *Context:* When integrating enterprise providers like AWS Cognito, default OIDC implementations (like `react-oidc-context`) redirect users to an unstyled, external AWS login page.
  - *Applied:* To maintain the "Extreme Premium" UI, always use provider SDKs (like `aws-amplify`'s `signIn`) to programmatically authenticate users directly from custom-built React components instead of relying on external hosted UIs.

- **Rule #3: Seamless State Persistence Across Auth**
  - *Context:* Users often start a query before signing up. Redirecting to auth wipes their intent.
  - *Applied:* Always use `sessionStorage` to serialize the user's current draft (Topic, DocType, etc.) before redirecting to Auth. On successful login, check for these keys and auto-restore them.

- **Rule #4: Prompt Length Restraint**
  - *Context:* Long prompts can hit input limits and cause generation failures or high costs.
  - *Applied:* Enforce a 500-character limit on the initial TopicInput to keep requests concise and within safety targets.

- **Rule #5: Private BYOK Isolation**
  - *Context:* Users are sensitive about their API keys.
  - *Applied:* Treat AI keys as strictly private. Move them out of public workflows and into private authenticated zones/Profile flows.

- **Rule #6: Premium Component Evolution**
  - *Context:* Standard HTML elements (like `<select>`) break the immersion of a premium UI.
  - *Applied:* Always favor custom, motion-enhanced components for critical user interactions to maintain a "Day 0" wow factor.

- **Rule #7: Immediate Feedback loops**
  - *Context:* Backend tasks (like API key verification) can take time.
  - *Applied:* Use loading states (spinners, skeleton loaders) and mock immediately successful feedback to keep the UI feeling responsive and "alive" while real integrations are pending.

- **Rule #8: Action-Centric Layout Constraints**
  - *Context:* Key conversion actions (like "Generate") shouldn't be pushed below the fold.
  - *Applied:* Force single-line horizontal layouts for high-intent search bars to maintain momentum.

- **Rule #9: Simplified Decision Architecture**
  - *Context:* Too much detail in options can cause cognitive load.
  - *Applied:* Use simple, punchy values and rename complex logic like "AI Decide" to "Default" for visual clarity.

- **Rule #10: Accessibility in High-Contrast Dark Mode**
  - *Context:* Small, low-opacity text can get lost in complex glassmorphic backgrounds.
  - *Applied:* Ensure meta-information (character counts, limits) uses sufficient opacity and contrast shadows.

- **Rule #11: Self-Healing AI Routing**
  - *Context:* Premium BYOK models can fail (rate limits, key expiration).
  - *Applied:* Implement an "Ordered Fallback" chain: Primary User Model -> Secondary User Models -> System Default (Bedrock/Haiku). This ensures a guaranteed successful generation.

- **Rule #12: Optimistic Concurrency Control (OCC) for Serverless**
  - *Context:* Multiple stateless API calls can lead to race conditions.
  - *Applied:* Use a `version` attribute and `ConditionExpression` in DynamoDB. Reject updates with `409 Conflict` if the version in the database has incremented since the last read.

- **Rule #13: React 19 Peer Dependency Resilience**
  - *Context:* Many libraries still target React 18 in their `package.json`.
  - *Applied:* `ERRESOLVE` warnings are typically non-breaking. If the build succeeds, avoid over-engineering overrides unless runtime crashes occur.

- **Rule #14: Official AI SDK Targeting**
  - *Context:* Community packages can point to placeholders.
  - *Applied:* Always use official scoped packages (e.g., `@anthropic-ai/sdk`) to ensure security and latest feature support.

- **Rule #15: Sliding Window Rate Limiting**
  - *Context:* AI endpoints are expensive and vulnerable to abuse.
  - *Applied:* Use Upstash Redis with a `Sliding Window` policy to allow for bursts while maintaining strict long-term caps.

- **Rule #16: Next.js 15 Async Params Compliance**
  - *Context:* In Next.js 15/16, `params` and `searchParams` in Route Handlers are Promises.
  - *Applied:* Always `await params` before accessing properties.

- **Rule #17: High-Fidelity Server-Side Export**
  - *Context:* Browser-centric PDF libraries (jsPDF) can cause Turbopack build failures due to dynamic node dependencies.
  - *Applied:* Favor robust server-side libraries like **PDFKit** for PDF generation. Store binary artifacts in **Amazon S3** and deliver them via **Presigned URLs** to guarantee security and build stability.

- **Rule #18: Targeted Rewriting Pattern (Phase 9)**
  - *Context:* Full document re-generations for minor edits (like tone changes) are expensive and can lead to content drift.
  - *Applied:* Use a specialized `action` handler in the AI engine for surgical edits. Define clear, isolated prompts for tasks like `rewrite_tone` and enforce a deterministic JSON return schema (e.g., `{ "rewrittenContent": "..." }`) to ensure the original content is transformed without being lost or hallucinated upon.

- **Rule #19: AI Component Factory (Phase 9)**
  - *Context:* Generic previews for presentations (like single text blocks) fail the "Extreme Premium" mandate.
  - *Applied:* Treat AI metadata (layouts, notes) as "Directives". Build a standalone `LayoutRenderer` factory that takes an AI Enum (e.g., `comparison`) and mounts a bespoke React component. This separates high-level generation from visual execution.

- **Rule #20: Dual-Write Resilience Pattern (Phase 10)**
  - *Context:* Cloud-only auto-saves (DynamoDB) can lose data during network drops and introduce latency.
  - *Applied:* Always commit to a Local Database (Dexie/IndexedDB) first. Use a `isDirty` flag to track items pending cloud-sync. Background sync should only clear the flag on a 200 OK from the API. This ensures "Zero Loss" creative workflows.

- **Rule #21: Cryptographical Encryption-At-Rest (Phase 11)**
  - *Context:* Storing raw user API keys (BYOK) in a database is a significant security liability, even in authenticated zones.
  - *Applied:* Always use **AWS KMS** to encrypt sensitive strings before they hit the persistence layer. Implement a "Surgical Decryption" pattern in API routes where the key is only decrypted in transient memory during the AI generation flow and never returned raw to the frontend. This achieves "Zero Exposure" at-rest.

- **Rule #22: Free-Tier RAG Emulation (Phase 13)**
  - *Context:* Full Vector-database ingestion (OpenSearch/Pinecone) is overkill and expensive for small sequential doc generation.
  - *Applied:* Maintain thematic context by aggressively querying the user's N most recent DynamoDB projects and injecting their raw text payloads directly into the AI's Base System Prompt.

- **Rule #23: ISR vs Private SaaS Data (Phase 14)**
  - *Context:* Incremental Static Regeneration (ISR) with Next.js is incredible for blogs/commerce but fatal for private dashboards. 
  - *Applied:* Never apply `revalidate` caching logic to routes behind an authentication wall (like Cognito). Treat User Dashboards as `force-dynamic` to prevent cross-tenant data caching on the edge CDN.

- **Rule #24: CloudWatch Structured Audit Logging (Phase 16)**
  - *Context:* Raw `console.log` in lambdas is hard to search for security events.
  - *Applied:* Create a unified `logAudit` function that parses NextJS events into strict JSON with guaranteed redaction of `sensitiveKeys`. This allows direct export to Datadog/CloudWatch metrics.

- **Rule #25: Universal NextJS Middleware for CORS (Phase 16)**
  - *Context:* Relying strictly on Next.js Edge handlers to enforce CORS leads to code duplication.
  - *Applied:* Use a root-level `middleware.ts` matching `/api/:path*`. Let the Edge network reject early.

- **Rule #26: Next.js 16.2.0 Turbopack Proxy Concurrency (Phase 17 Audit)**
  - *Context:* Next.js 16+ Turbopack compiler throws warnings stating `middleware` is deprecated in favor of `proxy`.
  - *Applied:* While `middleware.ts` maintains backward compatibility for Edge execution, large-scale V2 proxy routing should natively be migrated to `proxy.ts` configurations to align with strict Turbopack compilation expectations.

- **Rule #27: AI JSON Output Sandboxing (Phase 19 Debug)**
  - *Context:* Claude 3.5 Haiku frequently wraps its JSON outputs in markdown fences (e.g. ````json { ... } ````) despite `Only JSON` instructions.
  - *Applied:* Never invoke pure `JSON.parse(ai_text)`. Always extract the payload via `indexOf('{')` to `lastIndexOf('}')` to establish a safe boundary.

- **Rule #28: Bedrock Client Region Isolation (Phase 20 Debug)**
  - *Context:* `BedrockRuntimeClient` was falling back to `DYNAMODB_REGION=ap-south-2` (Mumbai) when `BEDROCK_REGION` was unset. Claude 3.5 Haiku is NOT available in `ap-south-2`, causing a `ResourceNotFoundException` (500).
  - *Applied:* Always declare `BEDROCK_REGION` EXPLICITLY in `.env.local` (set to `us-east-1`). Never share the Bedrock client init with DynamoDB's region override chain.

- **Rule #29: Always Separately Scope IAM Permissions for Bedrock (Phase 20 Debug)**
  - *Context:* The `SwiftDoc-Serverless` IAM user had DynamoDB + S3 permissions but NOT `bedrock:InvokeModel`. This caused a 403 `AccessDeniedException` masked as a generic 500 from the frontend.
  - *Applied:* Any IAM user that calls Bedrock MUST explicitly have `AmazonBedrockFullAccess` OR an inline policy allowing `bedrock:InvokeModel` on `arn:aws:bedrock:us-east-1::foundation-model/*`. Verify permissions with a standalone probe script before debugging AI code.

- **Rule #30: Use Global Inference Profiles for Cost-Optimized Cross-Region Bedrock (Phase 20 Upgrade)**
  - *Context:* Single-region Bedrock endpoints hit throttling limits quickly on free tier. Also, `ap-south-2` (Mumbai) has limited model availability.
  - *Applied:* Use model IDs prefixed with `global.` (e.g. `global.anthropic.claude-haiku-4-5-20251001-v1:0`) with `BEDROCK_REGION=ap-southeast-1`. This activates AWS's Global Inference routing, distributing load across regions for higher quotas, lower latency, and cheaper pricing.

- **Rule #31: Implement Multi-Tier Bedrock Fallback Chains (Phase 22 Resilience)**
  - *Context:* Any single Bedrock model can fail due to throttling, AWS quotas, legacy deprecation, or account enablement issues. A single model is a single point of failure.
  - *Applied:* Separate the raw `InvokeModelCommand` into a `invokeBedrockModel(modelId, body)` helper. Wrap primary and fallback calls in independent try/catch blocks. Only throw after ALL tiers fail, and log the full error context (model ID, region, HTTP status) for each failed tier.

- **Rule #32: AWS Bedrock Model Access Requires a Valid Billing Instrument (Phase 23 Debug)**
  - *Context:* Even with correct IAM permissions, Bedrock returns `403 INVALID_PAYMENT_INSTRUMENT` if no credit card/payment method is registered on the AWS account. This is separate from IAM and model enablement.
  - *Applied:* Before attempting Bedrock model enablement, always verify the account has a valid payment method at `AWS Console → Billing → Payment Methods`. Free-tier eligible models still require a payment instrument on file.

- **Rule #33: Amazon Titan Text Models Are NOT Available in ap-southeast-1 or ap-south-2 (Phase 23 Debug)**
  - *Context:* `amazon.titan-text-lite-v1` returns `ValidationException: invalid model identifier` in both `ap-southeast-1` (Singapore) and `ap-south-2` (Hyderabad). Titan models are only published in `us-east-1` and `eu-west-1`.
  - *Applied:* Do NOT use Titan as a Bedrock fallback when constrained to AP regions. Use Anthropic Claude (requires Marketplace subscription) or a custom inference profile instead.
