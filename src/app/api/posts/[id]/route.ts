import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await getAuthUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const post = await prisma.post.findUnique({ where: { id } });
  if (!post) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }
  if (post.authorId !== auth.userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { content, visibility } = body;

  const updateData: { content?: string; visibility?: "PUBLIC" | "PRIVATE" } = {};
  if (typeof content === "string") updateData.content = content;
  if (visibility === "PUBLIC" || visibility === "PRIVATE") updateData.visibility = visibility;

  const updated = await prisma.post.update({
    where: { id },
    data: updateData,
    include: { author: { select: { id: true, firstName: true, lastName: true, email: true } } },
  });

  const likeCount = await prisma.like.count({ where: { postId: id } });
  const commentCount = await prisma.comment.count({ where: { postId: id } });
  const isLiked = (await prisma.like.findFirst({ where: { postId: id, userId: auth.userId } })) !== null;

  return NextResponse.json({
    post: { ...updated, likeCount, commentCount, isLiked },
  });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await getAuthUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const post = await prisma.post.findUnique({ where: { id } });
  if (!post) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }
  if (post.authorId !== auth.userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.post.delete({ where: { id } });
  return NextResponse.json({ message: "Post deleted" });
}
