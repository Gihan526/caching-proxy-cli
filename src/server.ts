#!/usr/bin/env node
import express from "express";
import type { Request, Response } from "express";
import "dotenv/config";
import { Rclient, connectRedis } from "./redis.js";
import { Command } from 'commander';
const program = new Command();

const app = express();

program
  .name('caching-proxy')
  .description('Caching proxy server with Redis')
  .version('1.0.0')
  .option('-p, --port <number>', 'port number', '3000')
  .option('-i, --id <number>', 'post ID to fetch and cache')
  .option('-d, --debug', 'show debug output')
  .option('--clear-cache', 'clear all cache');

program.parse(process.argv);

const opts = program.opts();

if (opts.debug) console.log('opts:', opts);

const TTL_SECONDS = 60;

if (opts.id) {
  (async () => {
    const id = opts.id;
    const key = `post_${id}`;
    
    try {
      await connectRedis();
      
      const cached = await Rclient.get(key);
      if (cached) {
        console.log(`✓ Post ${id} found in cache:`, JSON.parse(cached));
        return;
      }

      console.log(`Fetching post ${id} from API...`);
      const apiRes = await fetch(`https://jsonplaceholder.typicode.com/posts/${id}`);
      
      if (!apiRes.ok) {
        console.error('API request failed');
        return;
      }

      const data = await apiRes.json();
      await Rclient.set(key, JSON.stringify(data), { EX: TTL_SECONDS });
      
      console.log(`✓ Post ${id} cached successfully:`, data);
    } catch (err) {
      console.error('Error:', err);
    }
  })();
}

app.get("/posts/:id", async (req: Request, res: Response) => {
  const id: any = req.params.id;
  const key: string = `post_${id}`;

  try {
    const cached = await Rclient.get(key);
    if (cached) {
      return res.json({ from: "redis", data: JSON.parse(cached) });
    }

    const apiRes = await fetch(
      `https://jsonplaceholder.typicode.com/posts/${id}`,
    );
    if (!apiRes.ok) {
      return res.status(502).json({ error: "API failed" });
    }

    const data = await apiRes.json();

    await Rclient.set(key, JSON.stringify(data), { EX: TTL_SECONDS });

    return res.json({ from: "api", data });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "server error" });
  }
});

const port = Number(opts.port || process.env.PORT || 3000);

connectRedis().then(() => {
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
});
