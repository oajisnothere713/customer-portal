import { serve } from "bun";
import { join } from "path";
import { statSync } from "fs";

const BASE_PATH = import.meta.dir;
const PORT = 3000;

serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);
    let filePath = join(BASE_PATH, url.pathname);

    try {
      // If the path is a directory, default to serving index.html
      const stat = statSync(filePath);
      if (stat.isDirectory()) {
        filePath = join(filePath, "index.html");
      }
      
      const file = Bun.file(filePath);
      
      // Check if file exists
      if (await file.exists()) {
        return new Response(file);
      } else {
        return new Response("Not Found", { status: 404 });
      }
    } catch {
      return new Response("Not Found", { status: 404 });
    }
  },
});

console.log(`🚀 Solar Industries Prototype is running!`);
console.log(`🌐 Local: http://localhost:${PORT}`);
console.log(`Press Ctrl+C to stop the server.`);