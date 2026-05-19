#!/usr/bin/env bash
# PreToolUse hook: block Edit/Write to protected paths.
#
# Reads the Claude Code hook JSON payload on stdin and exits 2 (with a
# clear stderr message) if the file_path matches a protected pattern:
#   - anything under data/cache/
#   - any .env* file
#
# Exit 0 otherwise (allows the tool call).

set -euo pipefail

payload="$(cat)"
file_path="$(printf '%s' "$payload" | jq -r '.tool_input.file_path // empty')"

if [[ -z "$file_path" ]]; then
  exit 0
fi

# Normalize: strip a leading "./" so the patterns match cleanly.
normalized="${file_path#./}"

# Match by path segment / basename rather than naive substring so we
# don't false-positive on a file legitimately named e.g. "envelope.ts".
basename="$(basename "$normalized")"

if [[ "$normalized" == data/cache/* || "$normalized" == */data/cache/* ]]; then
  printf 'block-protected-paths: refusing to edit %s — data/cache/ is the on-disk MCP response cache and is auto-managed.\n' "$file_path" 1>&2
  exit 2
fi

if [[ "$basename" == .env || "$basename" == .env.* ]]; then
  printf 'block-protected-paths: refusing to edit %s — .env files contain secrets and are gitignored. Edit .env.example for templates.\n' "$file_path" 1>&2
  exit 2
fi

exit 0
