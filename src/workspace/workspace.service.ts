import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WorkspaceService {
  constructor(private prisma: PrismaService) {}

  async create(name: string, userId: string) {
    // Generate a simple unique slug from the workspace name (e.g., "Acme Corp" -> "acme-corp-1234")
    const slug = `${name.toLowerCase().replace(/ /g, '-')}-${Math.floor(1000 + Math.random() * 9000)}`;

    // Use a database transaction so either both operations succeed, or nothing changes
    return this.prisma.$transaction(async (tx) => {
      const workspace = await tx.workspace.create({
        data: { name, slug },
      });

      // Automatically add the creator as an ADMIN member
      await tx.workspaceMember.create({
        data: {
          userId,
          workspaceId: workspace.id,
          role: 'ADMIN',
        },
      });

      return workspace;
    });
  }

  async findAllForUser(userId: string) {
    // Find all workspaces where this specific user is a member
    return this.prisma.workspace.findMany({
      where: {
        members: {
          some: { userId },
        },
      },
    });
  }
}
