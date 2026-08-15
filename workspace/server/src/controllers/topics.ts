import type { Request, Response } from 'express';
import { prisma } from '../prisma.js';

export async function getTopics(req: Request, res: Response) {
    const topics = await prisma.topic.findMany();
    res.json(topics);
}
