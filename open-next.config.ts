// OpenNext adapter config for Cloudflare Workers (https://opennext.js.org/cloudflare).
// No incremental cache binding: every page is dynamic (the header reads the session cookie), and
// catalogue fetches simply go to the Flask API. Add an R2/KV incremental cache here if that changes.
import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default defineCloudflareConfig({});
