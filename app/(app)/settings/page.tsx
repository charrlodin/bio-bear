"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import QRCode from "qrcode";

function MegaphoneIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 11l18-5v12L3 13v-2z" />
      <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
    </svg>
  );
}

function CheckIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function DownloadIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

const QR_COLORS = [
  { name: "Black", fg: "#000000", bg: "#FFFFFF" },
  { name: "Coral", fg: "#E85D4C", bg: "#FFFFFF" },
  { name: "Purple", fg: "#8B5CF6", bg: "#FFFFFF" },
  { name: "Mint", fg: "#34D399", bg: "#FFFFFF" },
  { name: "Dark", fg: "#FFFFFF", bg: "#0A0A0A" },
];

export default function SettingsPage() {
  const user = useQuery(api.users.getCurrentUser);
  const updateUsername = useMutation(api.users.updateUsername);
  const togglePublic = useMutation(api.users.togglePublic);
  const updateAnnouncement = useMutation(api.users.updateAnnouncement);
  const deleteAnnouncement = useMutation(api.users.deleteAnnouncement);
  const updateEmailCapture = useMutation(api.users.updateEmailCapture);
  const emailCaptures = useQuery(api.emailCaptures.getEmailCaptures);
  const exportCSV = useQuery(api.emailCaptures.exportEmailsCSV);

  const [username, setUsername] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [qrColor, setQrColor] = useState(QR_COLORS[0]);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [baseUrl, setBaseUrl] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [announcementText, setAnnouncementText] = useState("");
  const [announcementLink, setAnnouncementLink] = useState("");
  const [announcementActive, setAnnouncementActive] = useState(false);
  const [savingAnnouncement, setSavingAnnouncement] = useState(false);
  
  const [emailCaptureEnabled, setEmailCaptureEnabled] = useState(false);
  const [emailCaptureMessage, setEmailCaptureMessage] = useState("Subscribe for updates!");

  useEffect(() => {
    setBaseUrl(window.location.origin);
  }, []);

  useEffect(() => {
    if (user) {
      setUsername(user.username);
      setIsPublic(user.isPublic);
      if (user.announcement) {
        setAnnouncementText(user.announcement.text);
        setAnnouncementLink(user.announcement.link || "");
        setAnnouncementActive(user.announcement.isActive);
      }
      setEmailCaptureEnabled(user.emailCaptureEnabled || false);
      setEmailCaptureMessage(user.emailCaptureMessage || "Subscribe for updates!");
    }
  }, [user]);

  const generateQRCode = useCallback(async () => {
    if (!user || !baseUrl) return;
    
    const url = `${baseUrl}/${user.username}`;
    try {
      const dataUrl = await QRCode.toDataURL(url, {
        width: 300,
        margin: 2,
        color: {
          dark: qrColor.fg,
          light: qrColor.bg,
        },
      });
      setQrDataUrl(dataUrl);
    } catch (err) {
      console.error("Failed to generate QR code:", err);
    }
  }, [user, baseUrl, qrColor]);

  useEffect(() => {
    generateQRCode();
  }, [generateQRCode]);

  const downloadQRCode = async () => {
    if (!user || !baseUrl) return;
    
    const url = `${baseUrl}/${user.username}`;
    const canvas = document.createElement("canvas");
    await QRCode.toCanvas(canvas, url, {
      width: 1024,
      margin: 2,
      color: {
        dark: qrColor.fg,
        light: qrColor.bg,
      },
    });
    
    const link = document.createElement("a");
    link.download = `${user.username}-qrcode.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const handleSaveUsername = async () => {
    if (!username.trim()) {
      setMessage({ type: "error", text: "Username cannot be empty" });
      return;
    }

    setSaving(true);
    setMessage(null);

    try {
      await updateUsername({ username: username.toLowerCase() });
      setMessage({ type: "success", text: "Username updated successfully" });
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Failed to update username",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublic = async (value: boolean) => {
    setIsPublic(value);
    await togglePublic({ isPublic: value });
  };

  const handleSaveAnnouncement = async () => {
    if (!announcementText.trim()) return;
    setSavingAnnouncement(true);
    try {
      await updateAnnouncement({
        text: announcementText,
        link: announcementLink || undefined,
        isActive: announcementActive,
      });
    } catch (error) {
      console.error("Failed to save announcement:", error);
    } finally {
      setSavingAnnouncement(false);
    }
  };

  const handleDeleteAnnouncement = async () => {
    if (!confirm("Delete your announcement?")) return;
    setSavingAnnouncement(true);
    try {
      await deleteAnnouncement();
      setAnnouncementText("");
      setAnnouncementLink("");
      setAnnouncementActive(false);
    } catch (error) {
      console.error("Failed to delete announcement:", error);
    } finally {
      setSavingAnnouncement(false);
    }
  };

  const handleSaveEmailCapture = async () => {
    try {
      await updateEmailCapture({
        enabled: emailCaptureEnabled,
        message: emailCaptureMessage,
      });
    } catch (error) {
      console.error("Failed to save email capture:", error);
    }
  };

  const handleDownloadCSV = () => {
    if (!exportCSV) return;
    const blob = new Blob([exportCSV], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `biobear-emails-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!user) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-border rounded w-48 mb-8" />
        <div className="space-y-6">
          {[1, 2].map((i) => (
            <div key={i} className="h-40 bg-border rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold">Settings</h1>
        <p className="text-text-secondary mt-1">
          Manage your account settings
        </p>
      </div>

      {/* Username Section */}
      <section className="bg-bg-secondary rounded-2xl border border-border p-6 mb-6">
        <h2 className="font-display font-semibold text-lg mb-4">Username</h2>
        <p className="text-text-secondary text-sm mb-4">
          This is your unique URL: biobear.app/<strong>{username}</strong>
        </p>
        <div className="flex gap-3">
          <div className="flex-1">
            <div className="flex items-center bg-bg-primary border border-border rounded-xl overflow-hidden">
              <span className="px-4 py-3 bg-border/50 text-text-secondary text-sm">
                biobear.app/
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ""))}
                className="flex-1 px-4 py-3 bg-transparent focus:outline-none"
                placeholder="username"
              />
            </div>
            <p className="text-text-secondary text-xs mt-2">
              Only lowercase letters, numbers, dashes, and underscores
            </p>
          </div>
          <button
            onClick={handleSaveUsername}
            disabled={saving || username === user.username}
            className="px-6 py-3 bg-accent text-white rounded-xl font-medium hover:bg-accent-hover transition-colors disabled:opacity-50 h-fit"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
        {message && (
          <div
            className={`mt-4 p-3 rounded-xl text-sm ${
              message.type === "success"
                ? "bg-mint/10 text-mint"
                : "bg-red-50 text-red-500"
            }`}
          >
            {message.text}
          </div>
        )}
      </section>

      {/* Page Visibility Section */}
      <section className="bg-bg-secondary rounded-2xl border border-border p-6 mb-6">
        <h2 className="font-display font-semibold text-lg mb-4">Page Visibility</h2>
        <div className="space-y-3">
          <label
            className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-colors ${
              isPublic ? "border-accent bg-accent-soft" : "border-border hover:border-accent/50"
            }`}
          >
            <div>
              <p className="font-medium">Public</p>
              <p className="text-text-secondary text-sm">Anyone can view your page</p>
            </div>
            <input
              type="radio"
              name="visibility"
              checked={isPublic}
              onChange={() => handleTogglePublic(true)}
              className="sr-only"
            />
            {isPublic && <CheckIcon className="w-5 h-5 text-accent" />}
          </label>
          <label
            className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-colors ${
              !isPublic ? "border-accent bg-accent-soft" : "border-border hover:border-accent/50"
            }`}
          >
            <div>
              <p className="font-medium">Private</p>
              <p className="text-text-secondary text-sm">Only you can view your page</p>
            </div>
            <input
              type="radio"
              name="visibility"
              checked={!isPublic}
              onChange={() => handleTogglePublic(false)}
              className="sr-only"
            />
            {!isPublic && <CheckIcon className="w-5 h-5 text-accent" />}
          </label>
        </div>
      </section>

      {/* Announcement Section */}
      <section className="bg-bg-secondary rounded-2xl border border-border p-6 mb-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-coral/10 flex items-center justify-center text-coral">
            <MegaphoneIcon />
          </div>
          <div>
            <h2 className="font-display font-semibold text-lg">Announcement Banner</h2>
            <p className="text-text-secondary text-sm">Pin a message at the top of your page</p>
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Message <span className="text-text-secondary">({announcementText.length}/200)</span>
            </label>
            <textarea
              value={announcementText}
              onChange={(e) => setAnnouncementText(e.target.value.slice(0, 200))}
              rows={2}
              placeholder="New merch dropping Friday!"
              className="w-full px-4 py-3 bg-bg-primary border border-border rounded-xl focus:outline-none focus:border-accent resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Link (optional)</label>
            <input
              type="url"
              value={announcementLink}
              onChange={(e) => setAnnouncementLink(e.target.value)}
              placeholder="https://..."
              className="w-full px-4 py-3 bg-bg-primary border border-border rounded-xl focus:outline-none focus:border-accent"
            />
          </div>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={announcementActive}
              onChange={(e) => setAnnouncementActive(e.target.checked)}
              className="w-5 h-5 rounded border-border text-accent focus:ring-accent"
            />
            <span className="text-sm">Show announcement on page</span>
          </label>
          <div className="flex gap-2">
            <button
              onClick={handleSaveAnnouncement}
              disabled={savingAnnouncement || !announcementText.trim()}
              className="px-6 py-3 bg-accent text-white rounded-xl font-medium hover:bg-accent-hover transition-colors disabled:opacity-50"
            >
              {savingAnnouncement ? "Saving..." : "Save Announcement"}
            </button>
            {user?.announcement && (
              <button
                onClick={handleDeleteAnnouncement}
                disabled={savingAnnouncement}
                className="px-6 py-3 bg-bg-primary border border-border rounded-xl font-medium hover:border-red-500 hover:text-red-500 transition-colors disabled:opacity-50"
              >
                Delete
              </button>
            )}
          </div>
        </div>
      </section>

      {/* QR Code Section */}
      <section className="bg-bg-secondary rounded-2xl border border-border p-6 mb-6">
        <h2 className="font-display font-semibold text-lg mb-4">QR Code</h2>
        <p className="text-text-secondary text-sm mb-4">
          Download a QR code to share your page offline
        </p>
        <div className="flex flex-col sm:flex-row gap-6">
          <div className="flex-shrink-0">
            {qrDataUrl ? (
              <div 
                className="w-40 h-40 rounded-xl overflow-hidden border border-border"
                style={{ backgroundColor: qrColor.bg }}
              >
                <img src={qrDataUrl} alt="QR Code" className="w-full h-full" />
              </div>
            ) : (
              <div className="w-40 h-40 rounded-xl bg-bg-primary border border-border animate-pulse" />
            )}
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium mb-2">Color</label>
            <div className="flex gap-2 mb-4">
              {QR_COLORS.map((color) => (
                <button
                  key={color.name}
                  onClick={() => setQrColor(color)}
                  className={`w-8 h-8 rounded-full border-2 transition-all flex items-center justify-center ${
                    qrColor.name === color.name ? "ring-2 ring-offset-2 ring-accent" : ""
                  }`}
                  style={{ backgroundColor: color.bg, borderColor: color.fg }}
                  title={color.name}
                >
                  <div 
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: color.fg }}
                  />
                </button>
              ))}
            </div>
            <button
              onClick={downloadQRCode}
              className="inline-flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-xl font-medium hover:bg-accent-hover transition-colors"
            >
              <DownloadIcon className="w-4 h-4" />
              Download PNG
            </button>
            <p className="text-text-secondary text-xs mt-2">
              High resolution (1024x1024)
            </p>
          </div>
        </div>
        <canvas ref={canvasRef} className="hidden" />
      </section>

      {/* Email Capture Section */}
      <section className="bg-bg-secondary rounded-2xl border border-border p-6 mb-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
              <polyline points="22,6 12,13 2,6" />
            </svg>
          </div>
          <div>
            <h2 className="font-display font-semibold text-lg">Email Capture</h2>
            <p className="text-text-secondary text-sm">Collect emails from visitors</p>
          </div>
        </div>
        <div className="space-y-4">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={emailCaptureEnabled}
              onChange={(e) => setEmailCaptureEnabled(e.target.checked)}
              className="w-5 h-5 rounded border-border text-accent focus:ring-accent"
            />
            <span className="text-sm">Enable email signup form on my page</span>
          </label>
          <div>
            <label className="block text-sm font-medium mb-2">
              Call to action message
            </label>
            <input
              type="text"
              value={emailCaptureMessage}
              onChange={(e) => setEmailCaptureMessage(e.target.value)}
              placeholder="Subscribe for updates!"
              className="w-full px-4 py-3 bg-bg-primary border border-border rounded-xl focus:outline-none focus:border-accent"
            />
          </div>
          <button
            onClick={handleSaveEmailCapture}
            className="px-6 py-3 bg-accent text-white rounded-xl font-medium hover:bg-accent-hover transition-colors"
          >
            Save
          </button>
          
          {emailCaptures && emailCaptures.length > 0 && (
            <div className="mt-6 pt-6 border-t border-border">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium">{emailCaptures.length} email{emailCaptures.length !== 1 ? "s" : ""} collected</h3>
                <button
                  onClick={handleDownloadCSV}
                  className="flex items-center gap-2 text-sm text-accent hover:underline"
                >
                  <DownloadIcon className="w-4 h-4" />
                  Download CSV
                </button>
              </div>
              <div className="max-h-40 overflow-y-auto space-y-1">
                {emailCaptures.slice(0, 10).map((capture) => (
                  <p key={capture._id} className="text-sm text-text-secondary truncate">
                    {capture.email}
                  </p>
                ))}
                {emailCaptures.length > 10 && (
                  <p className="text-xs text-text-secondary">
                    ...and {emailCaptures.length - 10} more
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Account Info */}
      <section className="bg-bg-secondary rounded-2xl border border-border p-6">
        <h2 className="font-display font-semibold text-lg mb-4">Account</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <p className="text-text-secondary">{user.email}</p>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Member since</label>
            <p className="text-text-secondary">
              {new Date(user.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
