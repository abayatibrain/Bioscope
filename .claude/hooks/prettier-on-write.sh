#!/usr/bin/env bash
# PostToolUse hook: format .ts/.tsx/.md files after Edit or Write.
#
# Reads the Claude Code hook JSON payload on stdin, extracts the
# edited file path, and runs `npx prettier --write` on it if the
# extension matches and the file exists. Never blocks (post hooks
# shouldn't block).

set -euo pipefail

payload="$(cat)"
file_path="$(printf '%s' "$payload" | jq -r '.tool_input.file_path // empty')"

if [[ -z "$file_path" ]]; then
  exit 0
fi

case "$file_path" in
  *.ts|*.tsx|*.md)
    ;;
  *)
    exit 0
    ;;
esac

if [[ ! -f "$file_path" ]]; then
  exit 0
fi

# Run prettier; tolerate failures (e.g. parse errors) so we never break
# the editing flow. Emit to stderr so it's visible in transcripts.
if ! npx --yes prettier --log-level warn --write "$file_path" 1>&2; then
  printf 'prettier-on-write: prettier failed on %s (non-blocking)\n' "$file_path" 1>&2
fi

exit 0
