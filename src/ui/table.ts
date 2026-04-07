import chalk from "chalk";

export interface Column {
  header: string;
  width: number;
}

export function printTable(columns: Column[], rows: string[][]): void {
  const header = columns
    .map((c) => chalk.bold(c.header.padEnd(c.width)))
    .join("  ");
  const separator = columns.map((c) => "-".repeat(c.width)).join("  ");

  console.log(header);
  console.log(chalk.dim(separator));

  for (const row of rows) {
    const line = columns
      .map((c, i) => {
        const cell = row[i] ?? "";
        return cell.padEnd(c.width);
      })
      .join("  ");
    console.log(line);
  }
}
