# MCPBudget GitHub Action (`tanssor/mcpbudget-action`)

Audit Model Context Protocol (MCP) `tools/list` JSON files in CI for context-window token footprint, projected monthly LLM input spend, schema hygiene, and static tool-poisoning / destructive-annotation checks.

Powered by [MCPBudget](https://mcpbudget.tanssor.com) (`https://mcpbudget.tanssor.com`).

## Usage

```yaml
name: MCPBudget Context Gate
on: [pull_request]

jobs:
  mcp-audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: tanssor/mcpbudget-action@v1
        with:
          file: "./mcp-tools-list.json"
          token_budget: "15000"
          monthly_turns: "100000"
          fail_on_errors: "true"
```

## Inputs

| Input | Required | Default | Description |
| :--- | :---: | :--- | :--- |
| `file` | Yes | — | Path to your MCP `tools/list` JSON file |
| `token_budget` | No | `15000` | Maximum allowed tool-schema tokens before failing CI |
| `monthly_turns` | No | `100000` | Estimated monthly agent turns for LLM input cost projection |
| `fail_on_errors` | No | `true` | Fail CI if critical security/hygiene errors are detected |
| `endpoint` | No | `https://mcpbudget.tanssor.com/api/analyze` | MCPBudget API endpoint |

## Data Leaving Your CI Runner

This Action sends an HTTP `POST` request to `https://mcpbudget.tanssor.com/api/analyze` containing:
- The JSON contents of the file specified by `file` (`payload`)
- Numeric `token_budget` and `monthly_turns` settings

No repository source code, git credentials, environment variables, or GitHub tokens are transmitted.

## Limitations

- Token counts are estimates from a calibrated heuristic (~3.6 chars/token), not an exact model-specific tokenizer.
- Monthly spend is a projection from hardcoded per-1M-token input rates; model pricing changes over time, and prompt-caching discounts are excluded.
- Tool-poisoning checks are static regex heuristics; they do not guarantee absence of novel prompt injection or runtime malicious behavior.

## Links

- Web Auditor & Documentation: https://mcpbudget.tanssor.com
- Token Cost Calculator: https://mcpbudget.tanssor.com/mcp-token-cost-calculator
- Tool-Poisoning Scanner: https://mcpbudget.tanssor.com/mcp-tool-poisoning-scanner
