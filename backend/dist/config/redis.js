import { Redis } from "ioredis";
export const redisPublisher = new Redis(process.env.REDIS_URL || "redis://localhost:6379");
export const redisSubscriber = new Redis(process.env.REDIS_URL || "redis://localhost:6379");
redisPublisher.on("connect", () => console.log("✅ Redis Publisher connected"));
redisPublisher.on("error", (err) => console.error("❌ Redis Publisher error", err));
redisSubscriber.on("connect", () => console.log("✅ Redis Subscriber connected"));
redisSubscriber.on("error", (err) => console.error("❌ Redis Subscriber error", err));
//# sourceMappingURL=redis.js.map