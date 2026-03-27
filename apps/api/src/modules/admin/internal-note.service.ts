import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class InternalNoteService {
  constructor(private readonly prisma: PrismaService) {}

  async getNotes(targetType: string, targetId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.internalNote.findMany({
        where: { targetType, targetId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          author: {
            select: { id: true, username: true, tag: true, avatarKey: true, role: true },
          },
        },
      }),
      this.prisma.internalNote.count({ where: { targetType, targetId } }),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async createNote(targetType: string, targetId: string, content: string, authorId: string) {
    return this.prisma.internalNote.create({
      data: { targetType, targetId, content, authorId },
      include: {
        author: {
          select: { id: true, username: true, tag: true, avatarKey: true, role: true },
        },
      },
    });
  }

  async updateNote(noteId: string, content: string, authorId: string) {
    const note = await this.prisma.internalNote.findUnique({ where: { id: noteId } });
    if (!note) throw new NotFoundException('Not bulunamadı');

    return this.prisma.internalNote.update({
      where: { id: noteId },
      data: { content },
      include: {
        author: {
          select: { id: true, username: true, tag: true, avatarKey: true, role: true },
        },
      },
    });
  }

  async deleteNote(noteId: string) {
    const note = await this.prisma.internalNote.findUnique({ where: { id: noteId } });
    if (!note) throw new NotFoundException('Not bulunamadı');

    return this.prisma.internalNote.delete({ where: { id: noteId } });
  }
}
