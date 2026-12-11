# Watchfire by 1Alexander

A remote [Model Context Protocol](https://modelcontextprotocol.io) server for [Watchfire by 1Alexander](https://1alexander.ai/watchfire/mcp) (1Alexander is pronounced "One Alexander", also written "One Alexander" or "1 Alexander"). AI assistants can connect over Streamable HTTP, sign in with OAuth, and explore how AI answers mention your brand, cite sources, and recommend competitors.

This repository is the public listing and install docs for the hosted server. It is not the Watchfire application source.

## Connect with OAuth

- **Endpoint:** `https://1alexander.ai/watchfire/mcp`
- **Transport:** remote, stateless Streamable HTTP. Send JSON-RPC with `POST`. This is not a stdio server.
- **Authentication:** OAuth 2.1 with dynamic client registration. Sign in to 1Alexander with your email code, choose a workspace, and approve access.

Clients that support custom headers can also connect with a workspace API key. Create or manage keys under [Integrations](https://1alexander.ai/watchfire/app/integrations). Send the key as `Authorization: Bearer 1at_…`. Do not put credentials in the URL.

Registry manifest: [https://1alexander.ai/watchfire/server.json](https://1alexander.ai/watchfire/server.json)

## Client setup

### ChatGPT

1. If the 1Alexander directory listing is available, open it and select Install.
2. For custom setup, select **+ → Add custom MCP server**. Enter **1Alexander** and the server URL above. Choose OAuth with dynamic client registration. Review the risk warning, check **I understand and want to continue**, then select **Create as a plugin** and install it.
3. Sign in to 1Alexander with your email code, choose a workspace and approve access. In a new chat, type `@` and select the plugin.

If you don’t see the custom-server option, check your ChatGPT workspace permissions. Ask a workspace admin or owner to set up the plugin or grant creation access where supported.

### Claude

1. In Claude web or Desktop, go to **Customize → Connectors → Add custom connector**. On a managed workspace, an administrator may need to add it first.
2. Enter **1Alexander** and the server URL above. Choose **Sign in now** and **Register automatically** when prompted for an OAuth client.
3. Connect, sign in to 1Alexander, choose a workspace and approve access. Enable the connector from your conversation’s tools menu.

### Cursor

Copy the server entry from the repository’s [`.mcp.json`](.mcp.json) into `~/.cursor/mcp.json` for all projects or `.cursor/mcp.json` in your project. Open Cursor’s MCP settings and connect to authorize your workspace.

```json
{
  "mcpServers": {
    "watchfire": {
      "type": "http",
      "url": "https://1alexander.ai/watchfire/mcp"
    }
  }
}
```

### Other clients

Add a remote MCP server using Streamable HTTP and the server URL above. Choose OAuth if your client supports dynamic registration. Clients that support custom headers can connect with a workspace API key:

```json
{
  "mcpServers": {
    "1Alexander": {
      "url": "https://1alexander.ai/watchfire/mcp",
      "headers": {
        "Authorization": "Bearer ${env:WATCHFIRE_MCP_KEY}"
      }
    }
  }
}
```

## Tools

The server provides 57 tools. Free workspaces get the core tools. Source reports, cited-URL tools, recommendations and other Pro tools require a Pro plan ($99/month). Tools that change settings need OAuth with write access.

| Tool | What it does |
| --- | --- |
| `check_prompt` | Queue a ChatGPT re-run of an active tracked prompt by exact brand name. Queues only when live checks are available and returns the request status. Workspace re-run and spend limits apply. |
| `list_prompts` | Use list_brands to find brand_id. List tracked prompts in your connected workspace, optionally restricted to a brand. Includes inactive prompts that count toward plan capacity. |
| `list_brands` | List brands in your connected workspace with brand IDs, domains and tracked prompt counts, including inactive prompts. |
| `add_prompt` | Use list_brands to find brand_id. Add a tracked prompt (commercial by default) to a brand in your workspace. Use type branded for a question that names the brand. Inactive prompts count toward workspace prompt capacity. |
| `get_visibility` | Summarize non-branded visibility and brand knowledge from saved answers. Return weekly mention rates, ranking, changes where prompt coverage matches, and share of voice by engine and overall. |
| `get_citations` | Return cited URLs, domains, titles and occurrence counts from persisted successful answers in your organization, ordered by count. |
| `competitor_gap` | Find persisted answers where a recognized competitor is mentioned and your brand is absent. Optionally filter by competitor name. |
| `get_account` | Read plan, capacity, cadence and activity. No quota cost. |
| `list_engines` | List engines and plan cadence. |
| `create_brand` | Create a brand in the connected workspace, subject to workspace limits. |
| `update_brand` | Update a workspace brand by ID, name or domain. |
| `update_prompts` | Pause, resume or delete prompts. Delete requires confirm:true; otherwise returns the proposed deletions. Paused prompts consume capacity; deleted prompts free it. |
| `suggest_prompts` | Generate template prompt suggestions without model calls or tracked prompt slots. Optionally save them to a brand’s Suggested prompts queue with mcp:write. |
| `list_competitors` | List only competitors manually tracked in the workspace for the selected brand. Brands merely mentioned in answers or shown on the Overview leaderboard are excluded. |
| `add_competitor` | Track a competitor for a brand in the connected workspace, subject to workspace limits. |
| `remove_competitor` | Remove a tracked competitor while retaining stored answer evidence. |
| `get_prompt_answers` | Read stored answers with named brands, deduplicated citations and answer text up to 4,000 characters by default. The truncated flag indicates clipped text. Set detail to full for complete text, stored citation rows and official citation annotations. Use list_engines to see which engines are available in the workspace. This tool never runs a model. |
| `list_source_domains` | List source domains across eligible saved answers. Includes pagination and optional brand selection. Source reports require Pro. |
| `list_source_urls` | List source urls across eligible saved answers. Includes pagination and optional brand selection. Source reports require Pro. |
| `list_fan_outs` | List observed query fan-outs across eligible saved answers. Includes pagination and optional brand selection. |
| `get_competitor` | Look up a configured or discovered competitor by ID, including its domain, aliases, exclusion state and mention count. |
| `get_metrics_over_time` | Read workspace visibility metrics in UTC day, week or month buckets. Optionally filter by brand and inclusive dates. |
| `list_annotations` | Read saved chart annotations for a Pro workspace brand. |
| `create_annotation` | Add a dated note to a Pro workspace brand’s charts. |
| `get_csv_export` | Build a scoped REST CSV URL. The caller must supply its workspace bearer credential in the Authorization header. |
| `list_webhooks` | List workspace webhook origins, event subscriptions and status. Full endpoint paths and signing secrets stay in workspace administration. |
| `list_runs` | List saved workspace check runs in the plan history window. |
| `list_answers` | List eligible saved answers. Include a short excerpt on request. |
| `list_mentions` | List saved mentions in eligible brand answers. Optionally filter to one competitor. |
| `list_geo_audits` | List previously completed workspace GEO audits. |
| `get_geo_audit` | Read a saved audit’s target, scores, page count and regression flag. |
| `list_recommendations` | List stored recommendation artifacts for a Pro brand. |
| `get_recommendation` | Read a stored recommendation and its evidence for a Pro brand. |
| `list_tags` | List saved tag assignments on tracked prompts for a brand. |
| `list_team_members` | List workspace member identities, roles and project assignments. Requires OAuth. |
| `list_team_invitations` | List unexpired pending invitations. Requires owner or admin OAuth. |
| `list_local_businesses` | List grouped local businesses from eligible saved answers for a Pro brand. |
| `list_suggested_prompts` | List pending suggestions already saved for a brand. |
| `get_cited_url_details` | Summarize a cited URL across saved answers for a Pro brand. |
| `list_cited_url_occurrences` | List saved answers that cite a URL for a Pro brand, with prompt, engine and date. |
| `update_prompt_tags` | Replace all saved tags on a prompt. Pass an empty array to clear them. |
| `accept_suggested_prompts` | Add pending suggestions to tracked prompts. Reports each outcome, including cap_reached. Requires OAuth. |
| `reject_suggested_prompts` | Dismiss pending prompt suggestions. Requires OAuth. |
| `update_recommendation` | Change a saved Pro recommendation’s status. |
| `update_annotation` | Replace the date, label and optional category on a manual Pro chart annotation. |
| `delete_annotation` | Delete a manual Pro chart annotation. |
| `get_cited_url_content` | Read cached visible text for a cited URL on a Pro brand. |
| `list_geo_audit_findings` | List saved page and site-wide findings from one GEO audit run. |
| `compare_geo_audit_runs` | Compare scores and changed check statuses between two saved GEO audits. |
| `get_answer` | Read one eligible saved answer with an optional short excerpt. |
| `get_declined_answers` | Summarize attempted and declined answers in a brand’s plan history window. |
| `list_url_lists` | List saved URL lists for a Pro brand. |
| `get_mentions_by_citing_domain` | List saved answers and their mentions for a citing hostname or HTTP(S) URL, matched by exact normalized hostname. Requires Pro. |
| `get_top_sources` | Rank cited domains by the share of eligible saved answers citing them, with distinct URL counts, top engines and the answer window. Requires Pro. |
| `get_ai_model_position_distribution` | Return Models position buckets by engine and the window covered by the eligible saved answers. |
| `get_ai_overview_results` | List eligible saved Google AI Overview checks and whether an overview was shown. Requires Pro. |
| `list_locales` | List supported countries and languages from the tracked-prompt market catalog. |

`brand_id` arguments accept a brand ID, exact name, or domain.

### Can I run a live check?

The `check_prompt` tool accepts an active tracked prompt and its exact brand name for ChatGPT re-runs. Requests default to paused. When enabled, eligible verified workspaces can queue re-runs within shared workspace limits. The same prompt is deduplicated for ten minutes. The scheduler runs the checks within the existing spend limits.

## Support

- [MCP documentation](https://1alexander.ai/watchfire/mcp)
- [Watchfire by 1Alexander](https://1alexander.ai/watchfire)
- [1Alexander](https://1alexander.ai/)
- [Privacy policy](https://1alexander.ai/watchfire/privacy)
- Email [support@1alexander.ai](mailto:support@1alexander.ai) for help connecting or revoking access

## Marketplace listings

`lhm.plugin.json` is the LobeHub Market manifest for 1Alexander. After a tool change, regenerate it with `lhm plugin init --url https://1alexander.ai/watchfire/mcp` and publish it with `lhm plugin update`.
