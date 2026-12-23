#!/usr/bin/env node
import fs from "node:fs";

const filePath = process.env.INPUT_FILE || process.argv[2];
const tokenBudget = Number(process.env.INPUT_TOKEN_BUDGET || 15000);
const monthlyTurns = Number(process.env.INPUT_MONTHLY_TURNS || 100000);
const failOnErrors = String(process.env.INPUT_FAIL_ON_ERRORS || "true").toLowerCase() === "true";
const endpoint = process.env.INPUT_ENDPOINT || "https://mcpbudget.tanssor.com/api/analyze";

if (!filePath || !fs.existsSync(filePath)) {
  console.error(`MCPBudget Action: file not found: ${filePath || "<missing>"}`);
  process.exit(1);
}

const payload = JSON.parse(fs.readFileSync(filePath, "utf8"));
const res = await fetch(endpoint, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ payload, token_budget: tokenBudget, monthly_turns: monthlyTurns })
});

const data = await res.json();
if (!res.ok) {
  console.error("MCPBudget API error:", data.error || res.statusText);
  process.exit(1);
}

const s = data.summary;
const badge = `![MCPBudget](https://mcpbudget.tanssor.com/badge.svg?grade=${s.grade}&tokens=${s.total_tokens})`;
console.log(`MCPBudget Grade: ${s.grade} (${s.score}/100) | Tokens: ${s.total_tokens}/${s.token_budget} | Tools: ${s.tool_count} | Errors: ${s.errors} | Warnings: ${s.warnings}`);
console.log(`README Badge: ${badge}`);

if (process.env.GITHUB_STEP_SUMMARY) {
  fs.appendFileSync(
    process.env.GITHUB_STEP_SUMMARY,
    `### MCPBudget Audit Report\n${badge}\n\n- **Grade:** ${s.grade} (${s.score}/100)\n- **Total Tokens:** ${s.total_tokens} / ${s.token_budget}\n- **Errors / Warnings:** ${s.errors} / ${s.warnings}\n`
  );
}

if (s.over_budget) {
  console.error(`FAIL: Tool schema tokens (${s.total_tokens}) exceed budget (${s.token_budget}).`);
  process.exit(1);
}
if (failOnErrors && s.errors > 0) {
  console.error(`FAIL: ${s.errors} critical MCP security/spec error(s) detected.`);
  process.exit(1);
}
