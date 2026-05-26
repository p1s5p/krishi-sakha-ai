import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CropsService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    return this.prisma.crops.create({ data });
  }

  async findAll() {
    return this.prisma.crops.findMany();
  }

  async findOne(id: number) {
    return this.prisma.crops.findUnique({ where: { id } });
  }

  async update(id: number, data: any) {
    return this.prisma.crops.update({
      where: { id },
      data,
    });
  }

  async remove(id: number) {
    return this.prisma.crops.delete({ where: { id } });
  }
}
