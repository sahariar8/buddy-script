"use client";

import { useState, useRef, FormEvent } from "react";
import { useAuth } from "@/context/AuthContext";
import type { Post } from "./FeedContent";

interface Props {
  onPostCreated: (post: Post) => void;
}

export default function CreatePost({ onPostCreated }: Props) {
  const { user } = useAuth();
  const [content, setContent] = useState("");
  const [visibility, setVisibility] = useState("PUBLIC");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be under 5MB");
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setError("");
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !imageFile) return;

    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("content", content);
    formData.append("visibility", visibility);
    if (imageFile) formData.append("image", imageFile);

    try {
      const res = await fetch("/api/posts", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
        return;
      }
      onPostCreated(data.post);
      setContent("");
      removeImage();
    } catch {
      setError("Failed to create post");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="_feed_inner_timeline_post_area _b_radious6 _padd_b24 _padd_t24 _mar_b16">
      <div className="_feed_inner_timeline_content _padd_r24 _padd_l24">
        <form onSubmit={handleSubmit}>
          <div className="d-flex align-items-start gap-3 _mar_b14">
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
                fontSize: 14,
                flexShrink: 0,
              }}
            >
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            <div style={{ flex: 1 }}>
              <textarea
                className="form-control"
                placeholder="What's on your mind?"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={3}
                style={{
                  border: "1px solid #e8e8e8",
                  borderRadius: 8,
                  resize: "none",
                  fontSize: 14,
                }}
              />
            </div>
          </div>

          {imagePreview && (
            <div className="_mar_b14" style={{ position: "relative", display: "inline-block" }}>
              <img
                src={imagePreview}
                alt="Preview"
                style={{ maxWidth: "100%", maxHeight: 200, borderRadius: 8 }}
              />
              <button
                type="button"
                onClick={removeImage}
                style={{
                  position: "absolute",
                  top: 4,
                  right: 4,
                  background: "rgba(0,0,0,0.6)",
                  color: "#fff",
                  border: "none",
                  borderRadius: "50%",
                  width: 24,
                  height: 24,
                  cursor: "pointer",
                  fontSize: 14,
                  lineHeight: "24px",
                  textAlign: "center",
                }}
              >
                &times;
              </button>
            </div>
          )}

          {error && <div className="alert alert-danger py-1 mb-2" style={{ fontSize: 13 }}>{error}</div>}

          <div className="d-flex align-items-center justify-content-between">
            <div className="d-flex align-items-center gap-3">
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleImageSelect}
                style={{ display: "none" }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 16 16">
                  <path fill="#666" fillRule="evenodd" d="M10.867 1.333c2.257 0 3.774 1.581 3.774 3.933v5.435c0 2.352-1.517 3.932-3.774 3.932H5.101c-2.254 0-3.767-1.58-3.767-3.932V5.266c0-2.352 1.513-3.933 3.767-3.933h5.766zm0 1H5.101c-1.681 0-2.767 1.152-2.767 2.933v5.435c0 1.782 1.086 2.932 2.767 2.932h5.766c1.685 0 2.774-1.15 2.774-2.932V5.266c0-1.781-1.089-2.933-2.774-2.933z" clipRule="evenodd" />
                </svg>
                <span style={{ fontSize: 13, color: "#666" }}>Photo</span>
              </button>

              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value)}
                style={{
                  border: "1px solid #e8e8e8",
                  borderRadius: 4,
                  padding: "4px 8px",
                  fontSize: 13,
                  color: "#666",
                  background: "#fff",
                }}
              >
                <option value="PUBLIC">Public</option>
                <option value="PRIVATE">Private</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading || (!content.trim() && !imageFile)}
              className="_btn1"
              style={{
                padding: "6px 20px",
                borderRadius: 6,
                border: "none",
                fontSize: 13,
                cursor: "pointer",
                opacity: loading || (!content.trim() && !imageFile) ? 0.6 : 1,
              }}
            >
              {loading ? "Posting..." : "Post"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
