"use client";

import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";

const THEMES = [
  { name: "minimal_light", label: "Minimal Light", bg: "#FFFFFF", text: "#1A1A1A" },
  { name: "minimal_dark", label: "Minimal Dark", bg: "#0A0A0A", text: "#FAFAFA" },
  { name: "gradient", label: "Gradient", bg: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", text: "#FFFFFF" },
  { name: "pastel", label: "Pastel", bg: "#FDF2F8", text: "#831843" },
  { name: "neon", label: "Neon", bg: "#0F0F0F", text: "#39FF14" },
];

const BUTTON_STYLES = [
  { name: "filled", label: "Filled" },
  { name: "outline", label: "Outline" },
  { name: "soft", label: "Soft" },
];

const ACCENT_COLORS = [
  "#E85D4C",
  "#8B5CF6",
  "#34D399",
  "#F59E0B",
  "#3B82F6",
  "#EC4899",
  "#14B8A6",
  "#F97316",
];

const TEMPLATES = [
  {
    name: "Creator",
    description: "Bold and expressive",
    theme: "gradient",
    accentColor: "#8B5CF6",
    buttonStyle: "filled",
  },
  {
    name: "Business",
    description: "Clean and professional",
    theme: "minimal_light",
    accentColor: "#3B82F6",
    buttonStyle: "outline",
  },
  {
    name: "Minimal",
    description: "Simple and elegant",
    theme: "minimal_light",
    accentColor: "#1A1A1A",
    buttonStyle: "soft",
  },
  {
    name: "Dark Mode",
    description: "Sleek and modern",
    theme: "minimal_dark",
    accentColor: "#E85D4C",
    buttonStyle: "filled",
  },
  {
    name: "Pastel Dream",
    description: "Soft and friendly",
    theme: "pastel",
    accentColor: "#EC4899",
    buttonStyle: "soft",
  },
  {
    name: "Neon",
    description: "Bold and electric",
    theme: "neon",
    accentColor: "#39FF14",
    buttonStyle: "outline",
  },
];

function CameraIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  );
}

function TrashIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  );
}

export default function AppearancePage() {
  const user = useQuery(api.users.getCurrentUser);
  const updateTheme = useMutation(api.users.updateTheme);
  const updateProfile = useMutation(api.users.updateProfile);
  const updateSocialLinks = useMutation(api.users.updateSocialLinks);
  const generateUploadUrl = useMutation(api.users.generateUploadUrl);
  const updateAvatar = useMutation(api.users.updateAvatar);
  const deleteAvatar = useMutation(api.users.deleteAvatar);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [theme, setTheme] = useState({
    name: "minimal_light",
    accentColor: "#E85D4C",
    buttonStyle: "filled",
    showAvatar: true,
    showUsername: true,
    showSocials: true,
    showClickCounts: false,
    backgroundAnimation: "none" as "none" | "gradient" | "particles" | "waves",
  });

  const [bio, setBio] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [socials, setSocials] = useState<{ type: string; url: string }[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    if (user) {
      setTheme({
        ...user.theme,
        showClickCounts: user.theme.showClickCounts ?? false,
        backgroundAnimation: user.theme.backgroundAnimation ?? "none",
      });
      setBio(user.bio || "");
      setDisplayName(user.displayName);
      setSocials(user.socialLinks || []);
    }
  }, [user]);

  const handleSaveTheme = async () => {
    setSaving(true);
    await updateTheme({ theme });
    setSaving(false);
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    await updateProfile({ displayName, bio });
    setSaving(false);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file");
      return;
    }

    // Validate file size (2MB max)
    if (file.size > 2 * 1024 * 1024) {
      alert("Image must be less than 2MB");
      return;
    }

    setUploadingAvatar(true);
    try {
      const uploadUrl = await generateUploadUrl();
      const response = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      const { storageId } = await response.json();
      await updateAvatar({ storageId });
    } catch (error) {
      console.error("Failed to upload avatar:", error);
      alert("Failed to upload image. Please try again.");
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDeleteAvatar = async () => {
    if (!confirm("Remove your profile picture?")) return;
    setUploadingAvatar(true);
    try {
      await deleteAvatar();
    } catch (error) {
      console.error("Failed to delete avatar:", error);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveSocials = async () => {
    setSaving(true);
    const filteredSocials = socials
      .filter((s) => s.url.trim())
      .map((s) => ({
        type: s.type as "twitter" | "instagram" | "github" | "linkedin" | "website" | "youtube" | "tiktok",
        url: s.url,
      }));
    await updateSocialLinks({ socialLinks: filteredSocials });
    setSaving(false);
  };

  const updateSocial = (type: string, url: string) => {
    const existing = socials.find((s) => s.type === type);
    if (existing) {
      setSocials(socials.map((s) => (s.type === type ? { ...s, url } : s)));
    } else {
      setSocials([...socials, { type, url }]);
    }
  };

  const getSocialUrl = (type: string) => {
    return socials.find((s) => s.type === type)?.url || "";
  };

  if (!user) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-border rounded w-48 mb-8" />
        <div className="space-y-6">
          {[1, 2, 3].map((i) => (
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
        <h1 className="text-3xl font-display font-bold">Appearance</h1>
        <p className="text-text-secondary mt-1">
          Customize how your page looks
        </p>
      </div>

      {/* Templates Section */}
      <section className="bg-bg-secondary rounded-2xl border border-border p-6 mb-6">
        <h2 className="font-display font-semibold text-lg mb-2">Quick Templates</h2>
        <p className="text-text-secondary text-sm mb-4">
          Apply a pre-designed theme combination with one click
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {TEMPLATES.map((template) => {
            const templateTheme = THEMES.find((t) => t.name === template.theme);
            const isActive = 
              theme.name === template.theme && 
              theme.accentColor === template.accentColor && 
              theme.buttonStyle === template.buttonStyle;
            
            return (
              <button
                key={template.name}
                onClick={async () => {
                  const newTheme = {
                    ...theme,
                    name: template.theme,
                    accentColor: template.accentColor,
                    buttonStyle: template.buttonStyle,
                  };
                  setTheme(newTheme);
                  await updateTheme({ theme: newTheme });
                }}
                className={`relative p-4 rounded-xl border-2 transition-all text-left ${
                  isActive
                    ? "border-accent ring-2 ring-accent/20"
                    : "border-border hover:border-accent/50"
                }`}
              >
                <div 
                  className="w-full h-12 rounded-lg mb-3 flex items-center justify-center"
                  style={{ background: templateTheme?.bg }}
                >
                  <div
                    className="w-16 h-3 rounded-full"
                    style={{ backgroundColor: template.accentColor }}
                  />
                </div>
                <p className="font-medium text-sm">{template.name}</p>
                <p className="text-text-secondary text-xs">{template.description}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Profile Picture Section */}
      <section className="bg-bg-secondary rounded-2xl border border-border p-6 mb-6">
        <h2 className="font-display font-semibold text-lg mb-4">Profile Picture</h2>
        <div className="flex items-center gap-6">
          <div className="relative">
            {user.avatarUrl ? (
              <div
                className="w-24 h-24 rounded-full bg-cover bg-center border-4 border-border"
                style={{ backgroundImage: `url(${user.avatarUrl})` }}
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-accent/10 flex items-center justify-center text-3xl font-bold text-accent border-4 border-border">
                {user.displayName.charAt(0).toUpperCase()}
              </div>
            )}
            {uploadingAvatar && (
              <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>
          <div className="flex-1">
            <p className="text-sm text-text-secondary mb-3">
              Upload a photo to personalize your page. Max 2MB, JPG/PNG/WebP.
            </p>
            <div className="flex gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarUpload}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingAvatar}
                className="inline-flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-xl font-medium hover:bg-accent-hover transition-colors disabled:opacity-50"
              >
                <CameraIcon className="w-4 h-4" />
                {uploadingAvatar ? "Uploading..." : "Upload Photo"}
              </button>
              {user.avatarUrl && (
                <button
                  onClick={handleDeleteAvatar}
                  disabled={uploadingAvatar}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-bg-primary border border-border text-text-secondary rounded-xl font-medium hover:border-red-500 hover:text-red-500 transition-colors disabled:opacity-50"
                >
                  <TrashIcon className="w-4 h-4" />
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Profile Section */}
      <section className="bg-bg-secondary rounded-2xl border border-border p-6 mb-6">
        <h2 className="font-display font-semibold text-lg mb-4">Profile Info</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Display Name</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-4 py-3 bg-bg-primary border border-border rounded-xl focus:outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">
              Bio <span className="text-text-secondary">({bio.length}/300)</span>
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value.slice(0, 300))}
              rows={3}
              className="w-full px-4 py-3 bg-bg-primary border border-border rounded-xl focus:outline-none focus:border-accent resize-none"
              placeholder="Tell people about yourself..."
            />
          </div>
          <button
            onClick={handleSaveProfile}
            disabled={saving}
            className="px-6 py-3 bg-accent text-white rounded-xl font-medium hover:bg-accent-hover transition-colors disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </section>

      {/* Theme Section */}
      <section className="bg-bg-secondary rounded-2xl border border-border p-6 mb-6">
        <h2 className="font-display font-semibold text-lg mb-4">Theme</h2>
        <div className="grid grid-cols-5 gap-3 mb-6">
          {THEMES.map((t) => (
            <button
              key={t.name}
              onClick={() => setTheme({ ...theme, name: t.name })}
              className={`aspect-square rounded-xl border-2 transition-all overflow-hidden ${
                theme.name === t.name ? "border-accent ring-2 ring-accent/20" : "border-border hover:border-accent/50"
              }`}
              style={{ background: t.bg }}
              title={t.label}
            >
              <div className="w-full h-full flex items-center justify-center">
                <div
                  className="w-8 h-2 rounded-full"
                  style={{ backgroundColor: t.text }}
                />
              </div>
            </button>
          ))}
        </div>

        <h3 className="text-sm font-medium mb-3">Accent Color</h3>
        <div className="flex gap-2 mb-6">
          {ACCENT_COLORS.map((color) => (
            <button
              key={color}
              onClick={() => setTheme({ ...theme, accentColor: color })}
              className={`w-8 h-8 rounded-full transition-all ${
                theme.accentColor === color ? "ring-2 ring-offset-2 ring-accent" : ""
              }`}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>

        <h3 className="text-sm font-medium mb-3">Button Style</h3>
        <div className="flex gap-3 mb-6">
          {BUTTON_STYLES.map((style) => (
            <button
              key={style.name}
              onClick={() => setTheme({ ...theme, buttonStyle: style.name })}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                theme.buttonStyle === style.name
                  ? "bg-accent text-white"
                  : "bg-bg-primary border border-border hover:border-accent"
              }`}
            >
              {style.label}
            </button>
          ))}
        </div>

        <h3 className="text-sm font-medium mb-3">Display Options</h3>
        <div className="space-y-3 mb-6">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={theme.showAvatar}
              onChange={(e) => setTheme({ ...theme, showAvatar: e.target.checked })}
              className="w-5 h-5 rounded border-border text-accent focus:ring-accent"
            />
            <span className="text-sm">Show profile picture</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={theme.showUsername}
              onChange={(e) => setTheme({ ...theme, showUsername: e.target.checked })}
              className="w-5 h-5 rounded border-border text-accent focus:ring-accent"
            />
            <span className="text-sm">Show username</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={theme.showSocials}
              onChange={(e) => setTheme({ ...theme, showSocials: e.target.checked })}
              className="w-5 h-5 rounded border-border text-accent focus:ring-accent"
            />
            <span className="text-sm">Show social icons</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={theme.showClickCounts}
              onChange={(e) => setTheme({ ...theme, showClickCounts: e.target.checked })}
              className="w-5 h-5 rounded border-border text-accent focus:ring-accent"
            />
            <div>
              <span className="text-sm">Show click counts on links</span>
              <p className="text-xs text-text-secondary">Display how many times each link has been clicked</p>
            </div>
          </label>
        </div>

        <h3 className="text-sm font-medium mb-3">Background Animation</h3>
        <div className="flex flex-wrap gap-2 mb-6">
          {[
            { name: "none", label: "None" },
            { name: "gradient", label: "Gradient" },
            { name: "particles", label: "Particles" },
            { name: "waves", label: "Waves" },
          ].map((anim) => (
            <button
              key={anim.name}
              onClick={() => setTheme({ ...theme, backgroundAnimation: anim.name as "none" | "gradient" | "particles" | "waves" })}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                (theme.backgroundAnimation || "none") === anim.name
                  ? "bg-accent text-white"
                  : "bg-bg-primary border border-border hover:border-accent"
              }`}
            >
              {anim.label}
            </button>
          ))}
        </div>

        <button
          onClick={handleSaveTheme}
          disabled={saving}
          className="px-6 py-3 bg-accent text-white rounded-xl font-medium hover:bg-accent-hover transition-colors disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Theme"}
        </button>
      </section>

      {/* Social Links Section */}
      <section className="bg-bg-secondary rounded-2xl border border-border p-6">
        <h2 className="font-display font-semibold text-lg mb-4">Social Links</h2>
        <div className="space-y-4">
          {[
            { type: "twitter", label: "Twitter / X", placeholder: "https://twitter.com/username" },
            { type: "instagram", label: "Instagram", placeholder: "https://instagram.com/username" },
            { type: "github", label: "GitHub", placeholder: "https://github.com/username" },
            { type: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/in/username" },
            { type: "youtube", label: "YouTube", placeholder: "https://youtube.com/@username" },
            { type: "tiktok", label: "TikTok", placeholder: "https://tiktok.com/@username" },
            { type: "website", label: "Website", placeholder: "https://yoursite.com" },
          ].map(({ type, label, placeholder }) => (
            <div key={type}>
              <label className="block text-sm font-medium mb-2">{label}</label>
              <input
                type="url"
                value={getSocialUrl(type)}
                onChange={(e) => updateSocial(type, e.target.value)}
                placeholder={placeholder}
                className="w-full px-4 py-3 bg-bg-primary border border-border rounded-xl focus:outline-none focus:border-accent"
              />
            </div>
          ))}
          <button
            onClick={handleSaveSocials}
            disabled={saving}
            className="px-6 py-3 bg-accent text-white rounded-xl font-medium hover:bg-accent-hover transition-colors disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Social Links"}
          </button>
        </div>
      </section>
    </div>
  );
}
