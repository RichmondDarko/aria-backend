import 'dotenv/config';
import { createApp } from './app';
import { prisma } from './db';

const PORT = Number(process.env.PORT) || 4000;

async function main() {
  // Fail fast if the database is unreachable rather than starting a server
  // that will error on every request.
  await prisma.$connect();

  const app = createApp();

  const server = app.listen(PORT, () => {
    console.log(`ARIA backend listening on http://localhost:${PORT}`);
  });

  const shutdown = async (signal: string) => {
    console.log(`\nReceived ${signal}, shutting down gracefully...`);
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
