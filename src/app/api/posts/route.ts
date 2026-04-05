import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

export async function GET(request: NextRequest) {
  const auth = await getAuthUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const cursor = searchParams.get("cursor");
  const limit = Math.min(Number(searchParams.get("limit")) || 20, 50);

  const posts = await prisma.post.findMany({
    where: {
      OR: [
        { visibility: "PUBLIC" },
        { authorId: auth.userId, visibility: "PRIVATE" },
      ],
    },
    orderBy: { createdAt: "desc" },
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    include: {
      author: { select: { id: true, firstName: true, lastName: true, email: true } },
      _count: { select: { comments: true, likes: true } },
      likes: {
        where: { userId: auth.userId },
        select: { id: true },
        take: 1,
      },
    },
  });

  const hasMore = posts.length > limit;
  const results = hasMore ? posts.slice(0, limit) : posts;

  return NextResponse.json({
    posts: results.map((p) => ({
      ...p,
      isLiked: p.likes.length > 0,
      likeCount: p._count.likes,
      commentCount: p._count.comments,
      likes: undefined,
      _count: undefined,
    })),
    nextCursor: hasMore ? results[results.length - 1].id : null,
  });
}

export async function POST(request: NextRequest) {
  const auth = await getAuthUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const content = formData.get("content") as string;
  const visibility = (formData.get("visibility") as string) || "PUBLIC";
  const image = formData.get("image") as File | null;

  if (!content?.trim() && !image) {
    return NextResponse.json({ error: "Post must have content or an image" }, { status: 400 });
  }

  let imageUrl: string | null = null;

  if (image && image.size > 0) {
    if (image.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "Image must be under 5MB" }, { status: 400 });
    }

    const allowed = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (!allowed.includes(image.type)) {
      return NextResponse.json({ error: "Invalid image type" }, { status: 400 });
    }

    const isVercel = !!process.env.VERCEL;

    if (isVercel) {
      // On Vercel: store as base64 data URL in database
      const buffer = Buffer.from(await image.arrayBuffer());
      const base64 = buffer.toString("base64");
      imageUrl = `data:${image.type};base64,${base64}`;
    } else {
      // Local dev: save to filesystem
      const ext = image.name.split(".").pop() || "jpg";
      const filename = `${randomUUID()}.${ext}`;
      const uploadDir = path.join(process.cwd(), "public", "uploads");
      await mkdir(uploadDir, { recursive: true });
      const buffer = Buffer.from(await image.arrayBuffer());
      await writeFile(path.join(uploadDir, filename), buffer);
      imageUrl = `/uploads/${filename}`;
    }
  }

  const post = await prisma.post.create({
    data: {
      content: content?.trim() || "",
      imageUrl,
      visibility: visibility === "PRIVATE" ? "PRIVATE" : "PUBLIC",
      authorId: auth.userId,
    },
    include: {
      author: { select: { id: true, firstName: true, lastName: true, email: true } },
    },
  });

  return NextResponse.json({ post: { ...post, isLiked: false, likeCount: 0, commentCount: 0 } }, { status: 201 });
}
