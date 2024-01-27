import { PrismaClient } from '@prisma/client';

const prismaClientSingleton = () => {
  return new PrismaClient();
};

declare global {
  // biome-ignore lint/style/noVar: workaround to stop the client from being reinitialized in dev mode
  var globalPrisma: undefined | ReturnType<typeof prismaClientSingleton>;
}

export const prisma = globalThis.globalPrisma ?? prismaClientSingleton();

if (process.env.NODE_ENV !== 'production') globalThis.globalPrisma = prisma;
