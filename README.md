# cc — Claude Code Skill Package Manager

A package manager for Claude Code skills, hooks, agents, and workflows. Install Claude Code extensions directly from GitHub repos — like `npm` but for AI skills.

## Installation

```bash
git clone https://github.com/sarina-aulakh/CC.git
cd CC
npm install
npm run build
```

Add to your `~/.bashrc`:

```bash
export PATH="$PATH:/home/yourname/cc/dist"
source ~/.bashrc
```

## Usage

```bash
cc install hookify                  # install official plugin by name
cc install owner/repo               # install from GitHub
cc install owner/repo@tag           # install specific version
cc install myplugin --url /path     # install from local path or URL

cc remove hookify                   # remove with confirmation
cc remove hookify --force           # remove without confirmation

cc list                             # show all installed plugins
cc list --json                      # machine-readable output

cc update hookify                   # update a single plugin
cc update                           # update all plugins

cc search hook                      # search available plugins
cc search lsp --limit 5             # limit results
```

## How It Works

Each GitHub repo contains a `claude.package.json` manifest:

```json
{
  "name": "example-skill",
  "version": "1.0.0",
  "files": ["skills/", "hooks/", "commands/", "CLAUDE.md"],
  "dependencies": ["owner/other-repo"],
  "postinstall": "scripts/setup.sh"
}
```

When you run `cc install owner/repo`, it:

1. Parses the repo reference
2. Clones the repo from GitHub
3. Reads the manifest
4. Installs dependencies recursively
5. Copies files into `.claude/`
6. Saves metadata to the registry
7. Writes `claude.lock`

## Install Structure

```
.claude/
├── packages/
├── skills/
├── hooks/
├── commands/
└── workflows/
```

## Registry & Lockfile

Installed plugins are tracked at `~/.claude/cc/registry.json`:

```json
{
  "packages": {
    "owner/repo": {
      "version": "1.0.0",
      "commit": "abc123"
    }
  }
}
```

## Publishing a Skill

To make your repo installable with `cc`, add a `claude.package.json` to the root of your GitHub repo and push it. Anyone can then install it with:

```bash
cc install your-username/your-repo
```

## Tech Stack

- **TypeScript** + **Node.js**
- **Commander** — CLI framework
- **simple-git** — Git operations
- **fs-extra** — File system utilities
- **chalk** + **ora** — Terminal UI

## License

MIT
