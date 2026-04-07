#!/usr/bin/env node
import { program } from "commander";
import { installCommand } from "./commands/install.js";
import { removeCommand } from "./commands/remove.js";
import { listCommand } from "./commands/list.js";
import { updateCommand } from "./commands/update.js";
import { searchCommand } from "./commands/search.js";

program
  .name("cc")
  .description("Claude Code plugin manager")
  .version("0.1.0");

program
  .command("install <plugin>")
  .description(
    "Install a Claude Code plugin (e.g. hookify, owner/repo, github:owner/repo#ref)"
  )
  .option("--url <url>", "clone from a specific git URL (local path or https)")
  .action(installCommand);

program
  .command("remove <plugin>")
  .alias("uninstall")
  .description("Remove an installed plugin")
  .option("--force", "skip confirmation prompt")
  .action(removeCommand);

program
  .command("list")
  .description("List tracked plugins")
  .option("--json", "output as JSON")
  .action(listCommand);

program
  .command("update [plugin]")
  .description("Update one or all plugins")
  .action(updateCommand);

program
  .command("search <query>")
  .description("Search available plugins")
  .option("--limit <n>", "max results to show", "10")
  .action(searchCommand);

program.parse();
