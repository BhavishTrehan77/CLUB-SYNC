const { getCacheRedisClient } = require("../config/redis");

async function ensureConnected(client) {
    if (!client) return false;
    if (client.status === "ready") return true;
    if (client.status === "wait") {
        await client.connect();
        return client.status === "ready";
    }
    return false;
}

async function getJson(key) {
    try {
        const client = getCacheRedisClient();
        if (!(await ensureConnected(client))) return null;
        const raw = await client.get(key);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

async function setJson(key, value, ttlSeconds = 60) {
    try {
        const client = getCacheRedisClient();
        if (!(await ensureConnected(client))) return false;
        await client.set(key, JSON.stringify(value), "EX", ttlSeconds);
        return true;
    } catch {
        return false;
    }
}

async function delKeys(...keys) {
    const cleanKeys = keys.filter(Boolean);
    if (cleanKeys.length === 0) return;
    try {
        const client = getCacheRedisClient();
        if (!(await ensureConnected(client))) return;
        await client.del(...cleanKeys);
    } catch {
        // Non-blocking fallback
    }
}

async function getNamespaceVersion(namespace) {
    try {
        const client = getCacheRedisClient();
        if (!(await ensureConnected(client))) return "1";
        const ver = await client.get(`ns:${namespace}:ver`);
        return ver || "1";
    } catch {
        return "1";
    }
}

async function bumpNamespaceVersion(namespace) {
    try {
        const client = getCacheRedisClient();
        if (!(await ensureConnected(client))) return;
        await client.incr(`ns:${namespace}:ver`);
    } catch {
        // Non-blocking fallback
    }
}

module.exports = {
    getJson,
    setJson,
    delKeys,
    getNamespaceVersion,
    bumpNamespaceVersion
};
