"use client";

import { useState, useEffect, FormEvent } from "react";
import { useAuth } from "@/context/AuthContext";
import { timeAgo } from "@/lib/utils";
import LikesModal from "./LikesModal";

interface Author {
  id: string;
  firstName: string;
  lastName: string;
}

interface Reply {
  id: string;
  content: string;
  createdAt: string;
  author: Author;
  isLiked: boolean;
  likeCount: number;
}

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  author: Author;
  isLiked: boolean;
  likeCount: number;
  replyCount: number;
  replies: Reply[];
}

interface Props {
  postId: string;
  onCommentCountChange: (count: number) => void;
}

export default function CommentsSection({ postId, onCommentCountChange }: Props) {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [likesModal, setLikesModal] = useState<{ type: "comment"; id: string } | null>(null);

  useEffect(() => {
    fetchComments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId]);

  const fetchComments = async () => {
    const res = await fetch(`/api/comments?postId=${postId}`);
    if (res.ok) {
      const data = await res.json();
      setComments(data.comments);
      const totalCount = data.comments.reduce(
        (acc: number, c: Comment) => acc + 1 + c.replies.length,
        0
      );
      onCommentCountChange(totalCount);
    }
    setLoading(false);
  };

  const handleSubmitComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || submitting) return;
    setSubmitting(true);
    const res = await fetch("/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: newComment, postId }),
    });
    if (res.ok) {
      const data = await res.json();
      setComments((prev) => [...prev, data.comment]);
      setNewComment("");
      onCommentCountChange(
        comments.reduce((acc, c) => acc + 1 + c.replies.length, 0) + 1
      );
    }
    setSubmitting(false);
  };

  const handleSubmitReply = async (e: FormEvent, commentId: string) => {
    e.preventDefault();
    if (!replyText.trim() || submitting) return;
    setSubmitting(true);
    const res = await fetch("/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: replyText, postId, parentId: commentId }),
    });
    if (res.ok) {
      const data = await res.json();
      setComments((prev) =>
        prev.map((c) =>
          c.id === commentId
            ? { ...c, replies: [...c.replies, data.comment], replyCount: c.replyCount + 1 }
            : c
        )
      );
      setReplyText("");
      setReplyingTo(null);
      onCommentCountChange(
        comments.reduce((acc, c) => acc + 1 + c.replies.length, 0) + 1
      );
    }
    setSubmitting(false);
  };

  const handleLikeComment = async (commentId: string, isReply: boolean, parentId?: string) => {
    const res = await fetch(`/api/comments/${commentId}/like`, { method: "POST" });
    if (!res.ok) return;
    const data = await res.json();

    if (isReply && parentId) {
      setComments((prev) =>
        prev.map((c) =>
          c.id === parentId
            ? {
                ...c,
                replies: c.replies.map((r) =>
                  r.id === commentId
                    ? { ...r, isLiked: data.liked, likeCount: r.likeCount + (data.liked ? 1 : -1) }
                    : r
                ),
              }
            : c
        )
      );
    } else {
      setComments((prev) =>
        prev.map((c) =>
          c.id === commentId
            ? { ...c, isLiked: data.liked, likeCount: c.likeCount + (data.liked ? 1 : -1) }
            : c
        )
      );
    }
  };

  if (loading) {
    return <div className="text-center p-3"><small>Loading comments...</small></div>;
  }

  const avatarStyle = (name: string) => ({
    width: 32,
    height: 32,
    borderRadius: "50%",
    background: "#377DFF",
    display: "flex" as const,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    color: "#fff",
    fontWeight: 600,
    fontSize: 11,
    flexShrink: 0,
    content: name,
  });

  return (
    <div className="_feed_inner_timeline_cooment_area" style={{ padding: "0 24px" }}>
      {/* Comment Input */}
      <div className="_feed_inner_comment_box _mar_b14">
        <form onSubmit={handleSubmitComment} className="d-flex align-items-start gap-2">
          <div style={avatarStyle("")}>
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div style={{ flex: 1 }}>
            <textarea
              className="form-control"
              placeholder="Write a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              rows={1}
              style={{ fontSize: 13, border: "1px solid #e8e8e8", borderRadius: 8, resize: "none" }}
            />
          </div>
          <button
            type="submit"
            disabled={submitting || !newComment.trim()}
            style={{
              background: "#377DFF",
              color: "#fff",
              border: "none",
              borderRadius: 6,
              padding: "6px 12px",
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            Post
          </button>
        </form>
      </div>

      {/* Comments List */}
      {comments.map((comment) => (
        <div key={comment.id} className="_comment_main _mar_b14">
          <div className="d-flex gap-2" style={{ marginBottom: 8 }}>
            <div style={avatarStyle("")}>
              {comment.author.firstName[0]}{comment.author.lastName[0]}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ background: "#f5f5f5", borderRadius: 8, padding: "8px 12px" }}>
                <h6 style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>
                  {comment.author.firstName} {comment.author.lastName}
                </h6>
                <p style={{ fontSize: 13, marginBottom: 0, color: "#333" }}>{comment.content}</p>
              </div>
              <div className="d-flex align-items-center gap-3" style={{ marginTop: 4 }}>
                <button
                  onClick={() => handleLikeComment(comment.id, false)}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontSize: 12,
                    fontWeight: 600,
                    color: comment.isLiked ? "#377DFF" : "#666",
                  }}
                >
                  {comment.isLiked ? "Liked" : "Like"}
                  {comment.likeCount > 0 && (
                    <span
                      onClick={(e) => { e.stopPropagation(); setLikesModal({ type: "comment", id: comment.id }); }}
                      style={{ marginLeft: 4, cursor: "pointer" }}
                    >
                      ({comment.likeCount})
                    </span>
                  )}
                </button>
                <button
                  onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                  style={{ background: "none", border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600, color: "#666" }}
                >
                  Reply
                </button>
                <small style={{ color: "#999", fontSize: 11 }}>{timeAgo(comment.createdAt)}</small>
              </div>

              {/* Replies */}
              {comment.replies.map((reply) => (
                <div key={reply.id} className="d-flex gap-2" style={{ marginTop: 10, marginLeft: 16 }}>
                  <div style={{ ...avatarStyle(""), width: 28, height: 28, fontSize: 10 }}>
                    {reply.author.firstName[0]}{reply.author.lastName[0]}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ background: "#f5f5f5", borderRadius: 8, padding: "6px 10px" }}>
                      <h6 style={{ fontSize: 12, fontWeight: 600, marginBottom: 2 }}>
                        {reply.author.firstName} {reply.author.lastName}
                      </h6>
                      <p style={{ fontSize: 12, marginBottom: 0, color: "#333" }}>{reply.content}</p>
                    </div>
                    <div className="d-flex align-items-center gap-3" style={{ marginTop: 2 }}>
                      <button
                        onClick={() => handleLikeComment(reply.id, true, comment.id)}
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          fontSize: 11,
                          fontWeight: 600,
                          color: reply.isLiked ? "#377DFF" : "#666",
                        }}
                      >
                        {reply.isLiked ? "Liked" : "Like"}
                        {reply.likeCount > 0 && (
                          <span
                            onClick={(e) => { e.stopPropagation(); setLikesModal({ type: "comment", id: reply.id }); }}
                            style={{ marginLeft: 4, cursor: "pointer" }}
                          >
                            ({reply.likeCount})
                          </span>
                        )}
                      </button>
                      <small style={{ color: "#999", fontSize: 10 }}>{timeAgo(reply.createdAt)}</small>
                    </div>
                  </div>
                </div>
              ))}

              {/* Reply Input */}
              {replyingTo === comment.id && (
                <form
                  onSubmit={(e) => handleSubmitReply(e, comment.id)}
                  className="d-flex align-items-start gap-2"
                  style={{ marginTop: 8, marginLeft: 16 }}
                >
                  <div style={{ ...avatarStyle(""), width: 28, height: 28, fontSize: 10 }}>
                    {user?.firstName?.[0]}{user?.lastName?.[0]}
                  </div>
                  <div style={{ flex: 1 }}>
                    <textarea
                      className="form-control"
                      placeholder="Write a reply..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      rows={1}
                      autoFocus
                      style={{ fontSize: 12, border: "1px solid #e8e8e8", borderRadius: 8, resize: "none" }}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting || !replyText.trim()}
                    style={{
                      background: "#377DFF",
                      color: "#fff",
                      border: "none",
                      borderRadius: 6,
                      padding: "4px 10px",
                      fontSize: 12,
                      cursor: "pointer",
                    }}
                  >
                    Reply
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      ))}

      {likesModal && (
        <LikesModal
          entityType="comment"
          entityId={likesModal.id}
          onClose={() => setLikesModal(null)}
        />
      )}
    </div>
  );
}
