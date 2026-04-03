"use client";

import { useAuth } from "@/context/AuthContext";
import { useState, useRef, useEffect } from "react";

export default function Header() {
  const { user, logout } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <nav className="navbar navbar-expand-lg navbar-light _header_nav _padd_t10">
      <div className="container _custom_container">
        <div className="_logo_wrap">
          <a className="navbar-brand" href="/feed">
            <img src="/images/logo.svg" alt="Buddy Script" className="_nav_logo" />
          </a>
        </div>
        <div className="d-flex align-items-center ms-auto">
          <div ref={dropdownRef} style={{ position: "relative" }}>
            <div
              className="d-flex align-items-center"
              style={{ cursor: "pointer", gap: 8 }}
              onClick={() => setShowDropdown(!showDropdown)}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  background: "#377DFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  fontWeight: 600,
                  fontSize: 14,
                }}
              >
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </div>
              <span style={{ fontSize: 14, fontWeight: 500 }}>{user?.firstName} {user?.lastName}</span>
              <svg xmlns="http://www.w3.org/2000/svg" width="10" height="6" fill="none" viewBox="0 0 10 6">
                <path fill="#112032" d="M5 5l.354.354L5 5.707l-.354-.353L5 5zm4.354-3.646l-4 4-.708-.708 4-4 .708.708zm-4.708 4l-4-4 .708-.708 4 4-.708.708z" />
              </svg>
            </div>
            {showDropdown && (
              <div
                style={{
                  position: "absolute",
                  top: "calc(100% + 8px)",
                  right: 0,
                  zIndex: 9999,
                  background: "#fff",
                  borderRadius: 8,
                  boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
                  padding: 16,
                  minWidth: 220,
                }}
              >
                <div style={{ marginBottom: 8 }}>
                  <h4 style={{ fontSize: 15, fontWeight: 600, margin: 0 }}>{user?.firstName} {user?.lastName}</h4>
                  <p style={{ fontSize: 13, color: "#666", margin: 0 }}>{user?.email}</p>
                </div>
                <hr style={{ margin: "8px 0" }} />
                <button
                  onClick={logout}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#e74c3c",
                    cursor: "pointer",
                    fontWeight: 600,
                    fontSize: 14,
                    padding: "4px 0",
                    width: "100%",
                    textAlign: "left",
                  }}
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
