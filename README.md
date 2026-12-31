# Watchfire by 1Alexander

A remote [Model Context Protocol](https://modelcontextprotocol.io) server for [Watchfire by 1Alexander](https://1alexander.ai/watchfire/mcp). AI assistants can connect over Streamable HTTP, sign in with OAuth, and explore how AI answers mention your brand, cite sources, and recommend competitors.

This repository is the public listing and install docs for the hosted server. It is not the Watchfire application source.

## Connect with OAuth

- **Endpoint:** `https://1alexander.ai/watchfire/mcp`
- **Alias:** `https://1alexander.ai/watchfire/api/mcp` stays live and works the same way. Older `/ai-visibility-tracker` URLs keep working: pages such as `/ai-visibility-tracker/mcp` redirect to the Watchfire URLs, and the old `/ai-visibility-tracker/api/mcp` endpoint still answers directly.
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

The server provides 64 tools. Access to `check_prompt`, `get_citations`, and `competitor_gap` depends on workspace eligibility, and some tools need a Pro workspace.

### Core tools

| Tool | What it does |
| --- | --- |
| `get_account` | Read plan, capacity, cadence and activity. No quota cost. |
| `list_engines` | List engines and plan cadence. |
| `list_brands` | List workspace brands with IDs, domains and tracked prompt counts, including inactive prompts. |
| `create_brand` | Create a workspace brand. |
| `update_brand` | Update a workspace brand by ID, name or domain. |
| `list_prompts` | List tracked prompts, optionally for one brand. Inactive prompts count toward plan capacity. |
| `add_prompt` | Add a tracked prompt (commercial by default). Use type `branded` for a question that names the brand. |
| `update_prompts` | Pause, resume or archive prompts. Archiving requires `confirm: true`; otherwise the tool returns a preview. Paused prompts still use capacity; archived prompts free it and keep their history. |
| `list_archived_prompts` | List archived prompts and their archive dates. |
| `restore_prompts` | Restore archived prompts as paused. Each restored prompt uses capacity. |
| `suggest_prompts` | Generate suggestions from templates without calling a model or saving prompts. Adapt them and confirm wording before `add_prompt`. |
| `get_prompt_answers` | Read stored answers, named brands and citations. Default `detail` is `compact`. This tool reads from saved results. |
| `get_visibility` | Summarize unbranded visibility and brand knowledge from saved weekly results. |
| `list_competitors` | List manually tracked competitors for a brand. |
| `add_competitor` | Track a competitor for a brand. |
| `remove_competitor` | Remove a tracked competitor. Stored answer evidence is kept. |
| `get_citations` | List cited URLs, domains, titles and occurrence counts from saved successful answers. |
| `competitor_gap` | Find saved answers that mention a recognized competitor and omit your brand. |
| `check_prompt` | Queue a ChatGPT re-run of an active tracked prompt using its exact brand name. Uses shared re-run and spend limits and returns queue status. |

`brand_id` arguments accept a brand ID, exact name, or domain.

### More tools

- **Answers and sources:** `get_answer`, `list_answers`, `list_mentions`, `list_runs`, `get_declined_answers`, `list_source_domains`, `list_source_urls`, `get_top_sources`, `get_mentions_by_citing_domain`, `list_fan_outs`
- **Competitors:** `get_competitor`
- **Trends and engines:** `get_metrics_over_time`, `get_ai_model_position_distribution`, `get_ai_overview_results`, `list_locales`
- **Actions:** `list_actions`, `create_action`, `update_action`
- **Goals and page changes (Pro):** `list_goals`, `list_page_changes`
- **Annotations and tags:** `list_annotations`, `create_annotation`, `update_annotation`, `delete_annotation`, `list_tags`, `update_prompt_tags`
- **Suggestions and recommendations:** `list_suggested_prompts`, `accept_suggested_prompts`, `reject_suggested_prompts`, `list_recommendations`, `get_recommendation`, `update_recommendation`
- **Cited URLs:** `get_cited_url_details`, `list_cited_url_occurrences`, `get_cited_url_content`, `list_url_lists`
- **GEO audits:** `list_geo_audits`, `get_geo_audit`, `list_geo_audit_findings`, `compare_geo_audit_runs`
- **Workspace:** `list_team_members`, `list_team_invitations`, `list_webhooks`, `list_local_businesses`, `get_csv_export`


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
