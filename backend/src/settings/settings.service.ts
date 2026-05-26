import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return (this.prisma as any).settings.findMany();
  }

  async findByKey(key: string) {
    return (this.prisma as any).settings.findUnique({ where: { key } });
  }

  async update(key: string, value: string) {
    return (this.prisma as any).settings.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  async updateMany(settings: { key: string; value: string }[]) {
    return Promise.all(settings.map(s => this.update(s.key, s.value)));
  }
}
