import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const auth = await getAuthUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const postId = searchParams.get("postId");

  if (!postId) {
    return NextResponse.json({ error: "postId is required" }, { status: 400 });
  }

  const comments = await prisma.comment.findMany({
    where: { postId, parentId: null },
    orderBy: { createdAt: "asc" },
    include: {
      author: { select: { id: true, firstName: true, lastName: true } },
      _count: { select: { likes: true, replies: true } },
      likes: {
        where: { userId: auth.userId },
        select: { id: true },
        take: 1,
      },
      replies: {
        orderBy: { createdAt: "asc" },
        include: {
          author: { select: { id: true, firstName: true, lastName: true } },
          _count: { select: { likes: true } },
          likes: {
            where: { userId: auth.userId },
            select: { id: true },
            take: 1,
          },
        },
      },
    },
  });

  const formatted = comments.map((c) => ({
    id: c.id,
    content: c.content,
    createdAt: c.createdAt,
    author: c.author,
    isLiked: c.likes.length > 0,
    likeCount: c._count.likes,
    replyCount: c._count.replies,
    replies: c.replies.map((r) => ({
      id: r.id,
      content: r.content,
      createdAt: r.createdAt,
      author: r.author,
      isLiked: r.likes.length > 0,
      likeCount: r._count.likes,
    })),
  }));

  return NextResponse.json({ comments: formatted });
}

export async function POST(request: NextRequest) {
  const auth = await getAuthUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { content, postId, parentId } = await request.json();

  if (!content?.trim()) {
    return NextResponse.json({ error: "Content is required" }, { status: 400 });
  }

  if (!postId) {
    return NextResponse.json({ error: "postId is required" }, { status: 400 });
  }

  const comment = await prisma.comment.create({
    data: {
      content: content.trim(),
      postId,
      authorId: auth.userId,
      parentId: parentId || null,
    },
    include: {
      author: { select: { id: true, firstName: true, lastName: true } },
    },
  });

  return NextResponse.json({
    comment: { ...comment, isLiked: false, likeCount: 0, replyCount: 0, replies: [] },
  }, { status: 201 });
}
