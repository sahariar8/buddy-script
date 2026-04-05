"use client";

import { useState } from "react";
import type { Post } from "./FeedContent";
import CommentsSection from "./CommentsSection";
import LikesModal from "./LikesModal";
import { timeAgo } from "@/lib/utils";

interface Props {
  post: Post;
  currentUserId: string;
  onDeleted: (postId: string) => void;
  onLikeToggled: (postId: string, liked: boolean) => void;
  onEdited: (updatedPost: Post) => void;
}

export default function PostCard({ post, currentUserId, onDeleted, onLikeToggled, onEdited }: Props) {
  const [showComments, setShowComments] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showLikes, setShowLikes] = useState(false);
  const [liking, setLiking] = useState(false);
  const [commentCount, setCommentCount] = useState(post.commentCount);
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [editVisibility, setEditVisibility] = useState(post.visibility);
  const [saving, setSaving] = useState(false);

  const isAuthor = post.authorId === currentUserId;

  const handleLike = async () => {
    if (liking) return;
    setLiking(true);
    try {
      const res = await fetch(`/api/posts/${post.id}/like`, { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        onLikeToggled(post.id, data.liked);
      }
    } finally {
      setLiking(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this post?")) return;
    const res = await fetch(`/api/posts/${post.id}`, { method: "DELETE" });
    if (res.ok) onDeleted(post.id);
  };

  const handleEdit = async () => {
    if (saving || !editContent.trim()) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/posts/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: editContent, visibility: editVisibility }),
      });
      if (res.ok) {
        const data = await res.json();
        onEdited(data.post);
        setEditing(false);
      }
    } finally {
      setSaving(false);
    }
  };

  const cancelEdit = () => {
    setEditing(false);
    setEditContent(post.content);
    setEditVisibility(post.visibility);
  };

  return (
    <div className="_feed_inner_timeline_post_area _b_radious6 _padd_b24 _padd_t24 _mar_b16">
      <div className="_feed_inner_timeline_content _padd_r24 _padd_l24">
        {/* Post Header */}
        <div className="_feed_inner_timeline_post_top">
          <div className="_feed_inner_timeline_post_box">
            <div className="_feed_inner_timeline_post_box_image">
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  background: "#377DFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  fontWeight: 600,
                  fontSize: 13,
                }}
              >
                {post.author.firstName[0]}{post.author.lastName[0]}
              </div>
            </div>
            <div className="_feed_inner_timeline_post_box_txt">
              <h4 className="_feed_inner_timeline_post_box_title">
                {post.author.firstName} {post.author.lastName}
              </h4>
              <p className="_feed_inner_timeline_post_box_para">
                {timeAgo(post.createdAt)} &middot;{" "}
                <span style={{ color: post.visibility === "PRIVATE" ? "#e74c3c" : "#377DFF" }}>
                  {post.visibility === "PRIVATE" ? "Private" : "Public"}
                </span>
              </p>
            </div>
          </div>

          {isAuthor && (
            <div className="_feed_inner_timeline_post_box_dropdown" style={{ position: "relative" }}>
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="_feed_timeline_post_dropdown_link"
                style={{ background: "none", border: "none", cursor: "pointer", padding: 4 }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="4" height="17" fill="none" viewBox="0 0 4 17">
                  <circle cx="2" cy="2" r="2" fill="#C4C4C4" />
                  <circle cx="2" cy="8" r="2" fill="#C4C4C4" />
                  <circle cx="2" cy="15" r="2" fill="#C4C4C4" />
                </svg>
              </button>
              {showDropdown && (
                <div
                  style={{
                    position: "absolute",
                    top: "100%",
                    right: 0,
                    background: "#fff",
                    borderRadius: 8,
                    boxShadow: "0 4px 16px rgba(0,0,0,0.1)",
                    zIndex: 10,
                    minWidth: 150,
                    padding: 8,
                  }}
                >
                  <button
                    onClick={() => { setEditing(true); setShowDropdown(false); }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "#1890FF",
                      fontSize: 14,
                      padding: "8px 12px",
                      width: "100%",
                    }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 18 18">
                      <path stroke="#1890FF" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" d="M8.25 3H3a1.5 1.5 0 00-1.5 1.5V15A1.5 1.5 0 003 16.5h10.5A1.5 1.5 0 0015 15V9.75" />
                      <path stroke="#1890FF" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" d="M13.875 1.875a1.591 1.591 0 112.25 2.25L9 11.25 6 12l.75-3 7.125-7.125z" />
                    </svg>
                    Edit Post
                  </button>
                  <button
                    onClick={() => { handleDelete(); setShowDropdown(false); }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "#e74c3c",
                      fontSize: 14,
                      padding: "8px 12px",
                      width: "100%",
                    }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 18 18">
                      <path stroke="#e74c3c" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" d="M2.25 4.5h13.5M6 4.5V3a1.5 1.5 0 011.5-1.5h3A1.5 1.5 0 0112 3v1.5m2.25 0V15a1.5 1.5 0 01-1.5 1.5h-7.5a1.5 1.5 0 01-1.5-1.5V4.5h10.5z" />
                    </svg>
                    Delete Post
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Post Content / Edit Mode */}
        {editing ? (
          <div style={{ marginTop: 12, marginBottom: 12 }}>
            <textarea
              className="form-control"
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              rows={4}
              style={{ border: "1px solid #e8e8e8", borderRadius: 8, resize: "none", fontSize: 14, marginBottom: 8 }}
            />
            <div className="d-flex align-items-center justify-content-between">
              <select
                value={editVisibility}
                onChange={(e) => setEditVisibility(e.target.value)}
                style={{ border: "1px solid #e8e8e8", borderRadius: 4, padding: "4px 8px", fontSize: 13, color: "#666", background: "#fff" }}
              >
                <option value="PUBLIC">Public</option>
                <option value="PRIVATE">Private</option>
              </select>
              <div className="d-flex gap-2">
                <button
                  onClick={cancelEdit}
                  style={{ padding: "6px 16px", borderRadius: 6, border: "1px solid #ddd", background: "#fff", fontSize: 13, cursor: "pointer" }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleEdit}
                  disabled={saving || !editContent.trim()}
                  className="_btn1"
                  style={{ padding: "6px 16px", borderRadius: 6, border: "none", fontSize: 13, cursor: "pointer", opacity: saving || !editContent.trim() ? 0.6 : 1 }}
                >
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            {post.content && (
              <p className="_feed_inner_timeline_post_title" style={{ marginTop: 12, marginBottom: 12, whiteSpace: "pre-wrap" }}>
                {post.content}
              </p>
            )}
          </>
        )}

        {post.imageUrl && (
          <div className="_feed_inner_timeline_image">
            <img src={post.imageUrl} alt="Post" className="_time_img" style={{ maxWidth: "100%", borderRadius: 8 }} />
          </div>
        )}
      </div>

      {/* Reactions Bar */}
      <div className="_feed_inner_timeline_total_reacts _padd_r24 _padd_l24 _mar_b26" style={{ marginTop: 12 }}>
        <div className="_feed_inner_timeline_total_reacts_image">
          {post.likeCount > 0 && (
            <button
              onClick={() => setShowLikes(true)}
              style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}
            >
              <span style={{ fontSize: 16 }}>👍</span>
              <p className="_feed_inner_timeline_total_reacts_para mb-0">{post.likeCount}</p>
            </button>
          )}
        </div>
        <div className="_feed_inner_timeline_total_reacts_txt">
          <p className="_feed_inner_timeline_total_reacts_para1 mb-0">
            <button
              onClick={() => setShowComments(!showComments)}
              style={{ background: "none", border: "none", cursor: "pointer", color: "#666", fontSize: 13 }}
            >
              <span>{commentCount}</span> Comment{commentCount !== 1 ? "s" : ""}
            </button>
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="_feed_inner_timeline_reaction" style={{ borderTop: "1px solid #eee", paddingTop: 8, marginLeft: 24, marginRight: 24 }}>
        <button
          className={`_feed_inner_timeline_reaction_emoji _feed_reaction ${post.isLiked ? "_feed_reaction_active" : ""}`}
          onClick={handleLike}
          disabled={liking}
          style={{ background: "none", border: "none", cursor: "pointer", padding: "8px 16px" }}
        >
          <span className="_feed_inner_timeline_reaction_link">
            <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
              {post.isLiked ? "👍" : "👍"}{" "}
              <span style={{ color: post.isLiked ? "#377DFF" : "#666" }}>
                {post.isLiked ? "Liked" : "Like"}
              </span>
            </span>
          </span>
        </button>

        <button
          className="_feed_inner_timeline_reaction_comment _feed_reaction"
          onClick={() => setShowComments(!showComments)}
          style={{ background: "none", border: "none", cursor: "pointer", padding: "8px 16px" }}
        >
          <span className="_feed_inner_timeline_reaction_link">
            <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <svg className="_reaction_svg" xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 21 21">
                <path stroke="#000" d="M1 10.5c0-.464 0-.696.009-.893A9 9 0 019.607 1.01C9.804 1 10.036 1 10.5 1v0c.464 0 .696 0 .893.009a9 9 0 018.598 8.598c.009.197.009.429.009.893v6.046c0 1.36 0 2.041-.317 2.535a2 2 0 01-.602.602c-.494.317-1.174.317-2.535.317H10.5c-.464 0-.696 0-.893-.009a9 9 0 01-8.598-8.598C1 11.196 1 10.964 1 10.5v0z" />
                <path stroke="#000" strokeLinecap="round" strokeLinejoin="round" d="M6.938 9.313h7.125M10.5 14.063h3.563" />
              </svg>
              Comment
            </span>
          </span>
        </button>
      </div>

      {/* Comments Section */}
      {showComments && (
        <CommentsSection
          postId={post.id}
          onCommentCountChange={(count) => setCommentCount(count)}
        />
      )}

      {/* Likes Modal */}
      {showLikes && (
        <LikesModal
          entityType="post"
          entityId={post.id}
          onClose={() => setShowLikes(false)}
        />
      )}
    </div>
  );
}
