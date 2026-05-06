import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

let PrismaPg: any = undefined;
try {
  // Dynamically require the official Prisma Postgres adapter if available
  // This package is optional on install; if missing, PrismaClient will throw with guidance.
  PrismaPg = require('@prisma/adapter-pg').PrismaPg;
} catch (e) {
  PrismaPg = undefined;
}

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    // If adapter is available use it; otherwise rely on environment accelerateUrl (Prisma Accelerate)
    const options: any = {
      errorFormat: 'pretty',
      log: ['query', 'info', 'warn', 'error'],
    };

    if (PrismaPg && process.env.DATABASE_URL) {
      options.adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
    }

    super(options);
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
// import { Injectable, OnModuleInit } from '@nestjs/common';
// import { PrismaClient } from '../../prisma/generated/prisma/client';

// @Injectable()
// export class PrismaService extends PrismaClient implements OnModuleInit {
//   async onModuleInit() {
//     await this.$connect();
//   }

//   async onModuleDestroy() {
//     await this.$disconnect();
//   }
// }
