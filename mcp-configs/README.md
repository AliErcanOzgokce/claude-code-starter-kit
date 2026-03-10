# MCP Server Configurations

Ready-to-use configurations for popular Model Context Protocol (MCP) servers.

## Available Configs

| Config | Server | Purpose |
|--------|--------|---------|
| `github.json` | @modelcontextprotocol/server-github | GitHub issues, PRs, repos |
| `postgres.json` | @modelcontextprotocol/server-postgres | PostgreSQL database access |
| `filesystem-extended.json` | @modelcontextprotocol/server-filesystem | Extended file system access |
| `slack.json` | @modelcontextprotocol/server-slack | Slack messaging |
| `web-search.json` | @modelcontextprotocol/server-brave-search | Web search via Brave |

## Installation

```bash
# Add a server using the Claude CLI
claude mcp add-json github "$(cat mcp-configs/github.json | jq '.mcpServers.github')"

# Or merge into your .mcp.json manually
cat mcp-configs/github.json
```

## Environment Variables

Each config uses environment variable placeholders. Set these before use:

| Config | Required Variables |
|--------|-------------------|
| GitHub | `GITHUB_TOKEN` |
| PostgreSQL | `DATABASE_URL` |
| Slack | `SLACK_BOT_TOKEN`, `SLACK_TEAM_ID` |
| Brave Search | `BRAVE_API_KEY` |

## Scopes

MCP servers can be configured at three levels:

| Scope | File | Use |
|-------|------|-----|
| Local | `~/.claude.json` (under project path) | Private to you, this project |
| Project | `.mcp.json` in project root | Shared with team via git |
| User | `~/.claude.json` | All your projects |
