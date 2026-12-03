const IORedis = require("ioredis");

function parseRedisConfig() {
    const redisUrl = (process.env.REDIS_URL || "").trim();
    if (redisUrl) {
        try {
            const parsed = new URL(redisUrl);
            return {
                host: parsed.hostname || "localhost",
                port: Number(parsed.port) || 6379,
                username: parsed.username || undefined,
                password: parsed.password || undefined,
                tls: parsed.protocol === "rediss:" ? {} : undefined
            };
        } catch {
            console.warn("[redis] Invalid REDIS_URL; falling back to REDIS_HOST/REDIS_PORT.");
        }
    }

    return {
        host: process.env.REDIS_HOST || "localhost",
        port: Number(process.env.REDIS_PORT) || 6380,
        password: process.env.REDIS_PASSWORD || undefined
    };
}

let cacheClient = null;
let redisErrorLogged = false;

function getCacheRedisClient() {
    if (process.env.REDIS_DISABLED === "true") {
        return null;
    }

    if (!cacheClient) {
        const base = parseRedisConfig();
        cacheClient = new IORedis({
            ...base,
            maxRetriesPerRequest: 1,
            enableOfflineQueue: false,
            connectTimeout: 2000,
            lazyConnect: true,
            retryStrategy: (times) => Math.min(times * 1000, 15000)
        });

        cacheClient.on("error", (err) => {
            if (!redisErrorLogged) {
                console.warn("[redis] Cache unavailable, falling back to MongoDB:", err.message);
                redisErrorLogged = true;
            }
        });

        cacheClient.on("ready", () => {
            redisErrorLogged = false;
        });
    }

    return cacheClient;
}

function getBullmqConnection() {
    return {
        ...parseRedisConfig(),
        maxRetriesPerRequest: null,
        enableReadyCheck: false
    };
}

async function pingRedis() {
    const client = getCacheRedisClient();
    if (!client) return "disabled";
    try {
        if (client.status === "wait") {
            await client.connect();
        }
        const pong = await client.ping();
        return pong === "PONG" ? "connected" : "disconnected";
    } catch {
        return "disconnected";
    }
}

async function closeRedisClient() {
    if (cacheClient) {
        try {
            await cacheClient.quit();
        } catch {
            cacheClient.disconnect();
        }
        cacheClient = null;
    }
}

module.exports = {
    parseRedisConfig,
    getCacheRedisClient,
    getBullmqConnection,
    pingRedis,
    closeRedisClient
};
