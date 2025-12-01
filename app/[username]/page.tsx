"use client";

import { useEffect, useCallback, useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useParams } from "next/navigation";
import Link from "next/link";
import { getLinkIcon } from "@/components/LinkIcons";

function getVisitorId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem("biobear_visitor_id");
  if (!id) {
    id = Math.random().toString(36).substring(2) + Date.now().toString(36);
    localStorage.setItem("biobear_visitor_id", id);
  }
  return id;
}

function getDeviceType(): "mobile" | "desktop" | "tablet" {
  if (typeof window === "undefined") return "desktop";
  const ua = navigator.userAgent.toLowerCase();
  if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) return "tablet";
  if (/mobile|android|iphone|ipod|blackberry|opera mini|iemobile/i.test(ua)) return "mobile";
  return "desktop";
}

function TwitterIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function InstagramIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
}

function GitHubIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
    </svg>
  );
}

function LinkedInIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function YouTubeIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function TikTokIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
    </svg>
  );
}

function GlobeIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

const SOCIAL_ICONS: Record<string, React.FC<{ className?: string }>> = {
  twitter: TwitterIcon,
  instagram: InstagramIcon,
  github: GitHubIcon,
  linkedin: LinkedInIcon,
  youtube: YouTubeIcon,
  tiktok: TikTokIcon,
  website: GlobeIcon,
};

const THEMES: Record<string, { bg: string; text: string; cardBg: string; border: string }> = {
  minimal_light: { bg: "#FFFFFF", text: "#1A1A1A", cardBg: "#F5F5F5", border: "#E5E5E5" },
  minimal_dark: { bg: "#0A0A0A", text: "#FAFAFA", cardBg: "#1A1A1A", border: "#2A2A2A" },
  gradient: { bg: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", text: "#FFFFFF", cardBg: "rgba(255,255,255,0.1)", border: "rgba(255,255,255,0.2)" },
  pastel: { bg: "#FDF2F8", text: "#831843", cardBg: "#FFFFFF", border: "#FBCFE8" },
  neon: { bg: "#0F0F0F", text: "#39FF14", cardBg: "#1A1A1A", border: "#39FF14" },
};

export default function BioPage() {
  const params = useParams();
  const username = params.username as string;

  const user = useQuery(api.users.getUserByUsername, { username });
  const links = useQuery(
    api.links.getPublicLinks,
    user ? { userId: user._id } : "skip"
  );
  const recordView = useMutation(api.analytics.recordView);
  const recordClick = useMutation(api.analytics.recordClick);
  const addReaction = useMutation(api.reactions.addReaction);
  const captureEmail = useMutation(api.emailCaptures.captureEmail);
  
  const [visitorId, setVisitorId] = useState("");
  const [myReactions, setMyReactions] = useState<string[]>([]);
  const [emailInput, setEmailInput] = useState("");
  const [emailStatus, setEmailStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  
  const reactions = useQuery(
    api.reactions.getReactions,
    user ? { userId: user._id } : "skip"
  );
  
  const visitorReactions = useQuery(
    api.reactions.getVisitorReactions,
    user && visitorId ? { username, visitorId } : "skip"
  );

  const handleLinkClick = useCallback(async (linkId: Id<"links">, url: string) => {
    const referrer = typeof document !== "undefined" ? document.referrer : undefined;
    const device = getDeviceType();
    await recordClick({ linkId, referrer: referrer || undefined, device });
    window.open(url, "_blank");
  }, [recordClick]);

  useEffect(() => {
    setVisitorId(getVisitorId());
  }, []);
  
  useEffect(() => {
    if (visitorReactions) {
      setMyReactions(visitorReactions);
    }
  }, [visitorReactions]);

  useEffect(() => {
    if (user && user.isPublic) {
      const referrer = typeof document !== "undefined" ? document.referrer : undefined;
      const device = getDeviceType();
      recordView({ username, referrer: referrer || undefined, device });
    }
  }, [user, username, recordView]);
  
  const handleReaction = async (type: "fire" | "heart" | "clap") => {
    if (!visitorId) return;
    const result = await addReaction({ username, type, visitorId });
    if (result?.action === "added") {
      setMyReactions([...myReactions, type]);
    } else if (result?.action === "removed") {
      setMyReactions(myReactions.filter((r) => r !== type));
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;
    setEmailStatus("loading");
    try {
      const result = await captureEmail({ username, email: emailInput });
      if (result?.success) {
        setEmailStatus("success");
        setEmailInput("");
      } else {
        setEmailStatus("error");
      }
    } catch {
      setEmailStatus("error");
    }
  };

  if (user === undefined) {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center">
        <div className="animate-pulse text-text-secondary">Loading...</div>
      </div>
    );
  }

  if (!user || !user.isPublic) {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center">
        <div className="text-center px-6">
          <h1 className="text-4xl font-display font-bold mb-4">Page not found</h1>
          <p className="text-text-secondary mb-6">
            This BioBear page doesn&apos;t exist or is private.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-accent text-white rounded-full font-medium hover:bg-accent-hover transition-colors"
          >
            Create your own
          </Link>
        </div>
      </div>
    );
  }

  const theme = THEMES[user.theme.name] || THEMES.minimal_light;
  const accentColor = user.theme.accentColor;

  const getButtonStyle = (isPrimary: boolean) => {
    const baseStyles = "w-full p-4 rounded-2xl text-center font-medium transition-all hover:scale-[1.02]";
    
    if (isPrimary) {
      return `${baseStyles} text-white`;
    }

    switch (user.theme.buttonStyle) {
      case "outline":
        return `${baseStyles} bg-transparent border-2`;
      case "soft":
        return `${baseStyles} bg-opacity-10`;
      default:
        return baseStyles;
    }
  };

  const bgAnimation = user.theme.backgroundAnimation || "none";
  
  const getAnimatedBackground = () => {
    switch (bgAnimation) {
      case "gradient":
        return {
          background: `linear-gradient(-45deg, ${theme.bg}, ${accentColor}20, ${theme.bg}, ${accentColor}10)`,
          backgroundSize: "400% 400%",
          animation: "gradientBg 15s ease infinite",
        };
      case "waves":
        return {
          background: `${theme.bg} url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 320'%3E%3Cpath fill='${encodeURIComponent(accentColor)}' fill-opacity='0.1' d='M0,192L48,176C96,160,192,128,288,133.3C384,139,480,181,576,197.3C672,213,768,203,864,181.3C960,160,1056,128,1152,128C1248,128,1344,160,1392,176L1440,192L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z'%3E%3C/path%3E%3C/svg%3E") no-repeat bottom`,
          backgroundSize: "cover",
        };
      default:
        return { background: theme.bg };
    }
  };

  return (
    <>
      {bgAnimation !== "none" && (
        <style jsx global>{`
          @keyframes gradientBg {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-10px); }
          }
        `}</style>
      )}
      <div
        className="min-h-screen py-12 px-4 relative overflow-hidden"
        style={{ ...getAnimatedBackground(), color: theme.text }}
      >
        {bgAnimation === "particles" && (
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="absolute w-2 h-2 rounded-full opacity-20"
                style={{
                  backgroundColor: accentColor,
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animation: `float ${3 + Math.random() * 4}s ease-in-out infinite`,
                  animationDelay: `${Math.random() * 2}s`,
                }}
              />
            ))}
          </div>
        )}
        <div className="max-w-md mx-auto relative z-10">
        {/* Announcement Banner */}
        {user.announcement?.isActive && user.announcement.text && (
          <div 
            className="mb-6 p-4 rounded-2xl text-center"
            style={{ backgroundColor: accentColor, color: "#FFFFFF" }}
          >
            <p className="font-medium">{user.announcement.text}</p>
            {user.announcement.link && (
              <a
                href={user.announcement.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-2 text-sm underline opacity-90 hover:opacity-100"
              >
                Learn more
              </a>
            )}
          </div>
        )}
        
        {/* Profile */}
        <div className="text-center mb-8">
          {user.theme.showAvatar && user.avatarUrl && (
            <div
              className="w-24 h-24 rounded-full mx-auto mb-4 bg-cover bg-center border-4"
              style={{
                backgroundImage: `url(${user.avatarUrl})`,
                borderColor: accentColor,
              }}
            />
          )}
          {user.theme.showAvatar && !user.avatarUrl && (
            <div
              className="w-24 h-24 rounded-full mx-auto mb-4 flex items-center justify-center text-3xl font-bold"
              style={{ backgroundColor: accentColor, color: "#FFFFFF" }}
            >
              {user.displayName.charAt(0).toUpperCase()}
            </div>
          )}
          <h1 className="text-2xl font-display font-bold">{user.displayName}</h1>
          {user.theme.showUsername && (
            <p className="opacity-70">@{user.username}</p>
          )}
          {user.bio && (
            <p className="mt-3 opacity-80 max-w-xs mx-auto">{user.bio}</p>
          )}
        </div>

        {/* Social Icons */}
        {user.theme.showSocials && user.socialLinks.length > 0 && (
          <div className="flex justify-center gap-4 mb-8">
            {user.socialLinks.map((social) => {
              const Icon = SOCIAL_ICONS[social.type] || GlobeIcon;
              return (
                <a
                  key={social.type}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full flex items-center justify-center transition-transform hover:scale-110"
                  style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.border}` }}
                >
                  <Icon className="w-5 h-5" />
                </a>
              );
            })}
          </div>
        )}

        {/* Links */}
        <div className="space-y-3">
          {links?.map((link) => {
            const blockType = link.linkType || "link";
            const LinkIcon = getLinkIcon(link.icon);
            
            // Divider
            if (blockType === "divider") {
              return (
                <div 
                  key={link._id}
                  className="py-2"
                >
                  <div 
                    className="border-t" 
                    style={{ borderColor: theme.border }}
                  />
                </div>
              );
            }
            
            // Header
            if (blockType === "header") {
              return (
                <h3 
                  key={link._id}
                  className="text-lg font-semibold pt-4 pb-1 text-center"
                  style={{ color: theme.text }}
                >
                  {link.title}
                </h3>
              );
            }
            
            // Text block
            if (blockType === "text") {
              return (
                <p 
                  key={link._id}
                  className="text-sm opacity-80 text-center px-4"
                  style={{ color: theme.text }}
                >
                  {link.title}
                </p>
              );
            }
            
            // Regular link
            return (
              <button
                key={link._id}
                onClick={() => handleLinkClick(link._id, link.url)}
                className={getButtonStyle(link.isPrimary)}
                style={{
                  backgroundColor: link.isPrimary ? accentColor : theme.cardBg,
                  borderColor: user.theme.buttonStyle === "outline" ? theme.border : "transparent",
                  color: link.isPrimary ? "#FFFFFF" : theme.text,
                }}
              >
                <span className="flex items-center justify-center gap-2">
                  {LinkIcon && <LinkIcon className="w-5 h-5" />}
                  {link.title}
                  {user.theme.showClickCounts && link.clickCount > 0 && (
                    <span 
                      className="text-xs px-2 py-0.5 rounded-full"
                      style={{ 
                        backgroundColor: link.isPrimary ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.1)",
                      }}
                    >
                      {link.clickCount} clicks
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* Email Capture */}
        {user.emailCaptureEnabled && (
          <div className="mt-8">
            {emailStatus === "success" ? (
              <div 
                className="text-center p-4 rounded-2xl"
                style={{ backgroundColor: theme.cardBg, color: theme.text }}
              >
                <p className="font-medium">Thanks for subscribing!</p>
              </div>
            ) : (
              <form onSubmit={handleEmailSubmit} className="space-y-3">
                <p 
                  className="text-sm text-center opacity-80"
                  style={{ color: theme.text }}
                >
                  {user.emailCaptureMessage || "Subscribe for updates!"}
                </p>
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="your@email.com"
                    required
                    className="flex-1 px-4 py-3 rounded-xl text-sm focus:outline-none"
                    style={{
                      backgroundColor: theme.cardBg,
                      color: theme.text,
                      border: `1px solid ${theme.border}`,
                    }}
                  />
                  <button
                    type="submit"
                    disabled={emailStatus === "loading"}
                    className="px-6 py-3 rounded-xl font-medium text-sm transition-opacity disabled:opacity-50"
                    style={{ backgroundColor: accentColor, color: "#FFFFFF" }}
                  >
                    {emailStatus === "loading" ? "..." : "Subscribe"}
                  </button>
                </div>
                {emailStatus === "error" && (
                  <p className="text-red-500 text-xs text-center">Something went wrong. Try again.</p>
                )}
              </form>
            )}
          </div>
        )}

        {/* Reactions */}
        {reactions && (
          <div className="mt-10 flex justify-center gap-3">
            {[
              { type: "fire" as const, emoji: "🔥" },
              { type: "heart" as const, emoji: "❤️" },
              { type: "clap" as const, emoji: "👏" },
            ].map(({ type, emoji }) => {
              const isActive = myReactions.includes(type);
              const count = reactions.counts[type] || 0;
              return (
                <button
                  key={type}
                  onClick={() => handleReaction(type)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
                    isActive ? "scale-105" : "hover:scale-105"
                  }`}
                  style={{
                    backgroundColor: isActive ? accentColor : theme.cardBg,
                    color: isActive ? "#FFFFFF" : theme.text,
                    border: `1px solid ${isActive ? accentColor : theme.border}`,
                  }}
                >
                  <span className="text-lg">{emoji}</span>
                  {count > 0 && <span className="text-sm font-medium">{count}</span>}
                </button>
              );
            })}
          </div>
        )}

        {/* Footer */}
        <div className="mt-12 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-sm opacity-50 hover:opacity-100 transition-opacity"
          >
            <span className="font-display">bio<span style={{ color: accentColor }}>bear</span></span>
          </Link>
        </div>
        </div>
      </div>
    </>
  );
}
