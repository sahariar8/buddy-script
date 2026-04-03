"use client";

import { useAuth } from "@/context/AuthContext";
import { useState, useEffect, useCallback } from "react";
import CreatePost from "./CreatePost";
import PostCard from "./PostCard";
import Header from "./Header";

interface Author {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface Post {
  id: string;
  content: string;
  imageUrl: string | null;
  visibility: string;
  authorId: string;
  createdAt: string;
  author: Author;
  isLiked: boolean;
  likeCount: number;
  commentCount: number;
}

export default function FeedContent() {
  const { user, loading } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchPosts = useCallback(async (cursor?: string) => {
    const url = cursor ? `/api/posts?cursor=${cursor}` : "/api/posts";
    const res = await fetch(url);
    if (!res.ok) return;
    const data = await res.json();
    if (cursor) {
      setPosts((prev) => [...prev, ...data.posts]);
    } else {
      setPosts(data.posts);
    }
    setNextCursor(data.nextCursor);
  }, []);

  useEffect(() => {
    if (!loading && user) {
      fetchPosts().finally(() => setLoadingPosts(false));
    }
  }, [loading, user, fetchPosts]);

  const handleLoadMore = async () => {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    await fetchPosts(nextCursor);
    setLoadingMore(false);
  };

  const handlePostCreated = (post: Post) => {
    setPosts((prev) => [post, ...prev]);
  };

  const handlePostDeleted = (postId: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
  };

  const handleLikeToggled = (postId: string, liked: boolean) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, isLiked: liked, likeCount: p.likeCount + (liked ? 1 : -1) }
          : p
      )
    );
  };

  if (loading || loadingPosts) {
    return (
      <div className="_layout _layout_main_wrapper">
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "100vh" }}>
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="_layout _layout_main_wrapper">
      <div className="_main_layout">
        <Header />
        <div className="container _custom_container">
          <div className="row justify-content-center">
            <div className="col-xl-7 col-lg-8 col-md-10">
              <div className="_feed_inner_timeline _padd_t24">
                <CreatePost onPostCreated={handlePostCreated} />

                {posts.length === 0 && (
                  <div className="text-center _padd_t24 _padd_b24">
                    <p style={{ color: "#666" }}>No posts yet. Be the first to share something!</p>
                  </div>
                )}

                {posts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    currentUserId={user?.id || ""}
                    onDeleted={handlePostDeleted}
                    onLikeToggled={handleLikeToggled}
                  />
                ))}

                {nextCursor && (
                  <div className="text-center _mar_b16">
                    <button
                      className="_btn1"
                      onClick={handleLoadMore}
                      disabled={loadingMore}
                      style={{ padding: "8px 24px", borderRadius: "6px", border: "none", cursor: "pointer" }}
                    >
                      {loadingMore ? "Loading..." : "Load More"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
