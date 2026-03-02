import express from "express";
import type { Request, Response } from "express";
import "dotenv/config";
import { Rclient, connectRedis } from "./redis.js";

const app = express();


const TTL_SECONDS = 60;

app.get("/posts/:id", async (req: Request, res: Response) => {
  const id : any = req.params.id ;
  const key: string = `post_${id}`; 

  try {
    
    const cached = await Rclient.get(key);
    if (cached) {
      return res.json({ from: "redis", data: JSON.parse(cached) });
    }

    
    const apiRes = await fetch(`https://jsonplaceholder.typicode.com/posts/${id}`);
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



const port = Number(process.env.PORT ?? 3000);

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});