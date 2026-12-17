#!/bin/bash
# Link the shared skills from repo-template into this checkout. Run it once after
# cloning; it installs a git hook that does the same for each new worktree.
# The links are specific to this machine, so git ignores them.
# If repo-template is not at ~/repos/repo-template, set REPO_TEMPLATE to its path
# the first time; the script remembers it in this repo's local git config.
set -euo pipefail

# Shared skills this repo does not use, separated by spaces.
skip="swift-formatting"

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)"
template="${REPO_TEMPLATE:-$(git -C "$root" config repotemplate.path || echo "$HOME/repos/repo-template")}"

if [ ! -x "$template/link.sh" ]; then
  echo "repo-template not found at $template. Clone it there, or set REPO_TEMPLATE:" >&2
  echo "  git clone https://github.com/bodawei/repo-template.git $template" >&2
  exit 1
fi

[ -z "${REPO_TEMPLATE:-}" ] || git -C "$root" config repotemplate.path "$(cd "$template" && pwd -P)"

hooks="$(cd "$root" && cd "$(git rev-parse --git-common-dir)" && pwd -P)/hooks"

if [ -n "$(git -C "$root" config core.hooksPath || true)" ]; then
  echo "core.hooksPath is set, so no hook was installed in $hooks"
elif [ ! -e "$hooks/post-checkout" ]; then
  mkdir -p "$hooks"
  cat > "$hooks/post-checkout" <<'HOOK'
#!/bin/sh
# Installed by scripts/setup-skills.sh: link the shared skills in new worktrees.
# The previous HEAD is all zeros only when a clone or worktree is created.
case "$1" in *[!0]*) exit 0 ;; esac
[ ! -x scripts/setup-skills.sh ] || scripts/setup-skills.sh >/dev/null || true
HOOK
  chmod +x "$hooks/post-checkout"
  echo "installed $hooks/post-checkout"
elif ! grep -q setup-skills.sh "$hooks/post-checkout"; then
  echo "$hooks/post-checkout already exists; have it run scripts/setup-skills.sh" >&2
fi

# $skip is unquoted so that each name becomes its own argument.
"$template/link.sh" "$root" $skip
