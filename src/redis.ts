import { createClient } from "redis";
import "dotenv/config";

export const Rclient = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
});

Rclient.on("error", (err) => {
  console.error("Redis error:", err);
});

export async function connectRedis() {
  if (!Rclient.isOpen) {
    await Rclient.connect();
    console.log("Redis connected");
  }
}