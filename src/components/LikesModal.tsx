"use client";

import { useState, useEffect } from "react";

interface LikeUser {
  id: string;
  firstName: string;
  lastName: string;
}

interface Props {
  entityType: "post" | "comment";
  entityId: string;
  onClose: () => void;
}

export default function LikesModal({ entityType, entityId, onClose }: Props) {
  const [users, setUsers] = useState<LikeUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const url =
      entityType === "post"
        ? `/api/posts/${entityId}/likes`
        : `/api/comments/${entityId}/likes`;
    fetch(url)
      .then((res) => res.json())
      .then((data) => setUsers(data.likes || []))
      .finally(() => setLoading(false));
  }, [entityType, entityId]);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.4)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: 12,
          padding: 24,
          minWidth: 300,
          maxWidth: 400,
          maxHeight: "60vh",
          overflow: "auto",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>People who liked this</h5>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer" }}>
            &times;
          </button>
        </div>

        {loading ? (
          <p>Loading...</p>
        ) : users.length === 0 ? (
          <p style={{ color: "#666" }}>No likes yet</p>
        ) : (
          users.map((u) => (
            <div key={u.id} className="d-flex align-items-center gap-2 mb-2">
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  background: "#377DFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  fontWeight: 600,
                  fontSize: 12,
                }}
              >
                {u.firstName[0]}{u.lastName[0]}
              </div>
              <span style={{ fontSize: 14 }}>{u.firstName} {u.lastName}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
