import fs from "fs";
import path from "path";

function removeConsoleLogs(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      removeConsoleLogs(fullPath);
    } else if (
      fullPath.endsWith(".ts") ||
      fullPath.endsWith(".tsx") ||
      fullPath.endsWith(".js") ||
      fullPath.endsWith(".jsx")
    ) {
      let content = fs.readFileSync(fullPath, "utf8");

      // Regex to match console.log statements
      // This is a simple regex that matches `console.log(...)` and handles multiline up to the closing `);` or `)`
      // A more robust way is to just comment it out
      const newContent = content.replace(/^[ \t]*console\.log\([\s\S]*?\);?[ \t]*\n?/gm, "");

      if (newContent !== content) {
        fs.writeFileSync(fullPath, newContent, "utf8");
        console.log(`Updated ${fullPath}`);
      }
    }
  }
}

removeConsoleLogs(path.join(process.cwd(), "src"));
console.log("Done!");
