import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DocumentService {
  constructor(private prisma: PrismaService) {}

  // Fetches the current full document layout when a user first clicks on it
  async findOne(id: string) {
    return this.prisma.document.findUnique({
      where: { id },
    });
  }

  // Persists the merged auto-save changes down to PostgreSQL
  async updateContent(id: string, content: string) {
    return this.prisma.document.update({
      where: { id },
      data: { content },
    });
  }
}
