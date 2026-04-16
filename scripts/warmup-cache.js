const Redis = require('ioredis');

async function warmupCache() {
    const redis = new Redis({
        host: process.env.REDIS_HOST,
        port: parseInt(process.env.REDIS_PORT),
        password: process.env.REDIS_PASSWORD,
        tls: process.env.REDIS_TLS === 'true' ? {} : undefined
    });

    try {
        // Add your cache warmup logic here
        console.log('Starting cache warmup...');
        
        // Example: Pre-cache some data
        await redis.set('system:status', 'ready');
        await redis.set('system:lastWarmup', new Date().toISOString());
        
        console.log('Cache warmup completed successfully');
    } catch (error) {
        console.error('Error during cache warmup:', error);
        process.exit(1);
    } finally {
        await redis.quit();
    }
}

warmupCache(); 