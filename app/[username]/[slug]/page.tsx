"use client";

import { useEffect, useCallback } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useParams } from "next/navigation";
import Link from "next/link";

function getDeviceType(): "mobile" | "desktop" | "tablet" {
  if (typeof window === "undefined") return "desktop";
  const ua = navigator.userAgent.toLowerCase();
  if (/tablet|ipad|playbook|silk/i.test(ua)) return "tablet";
  if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua)) return "mobile";
  return "desktop";
}

const THEMES: Record<string, { bg: string; text: string; cardBg: string; border: string }> = {
  minimal_light: { bg: "#FAFAF9", text: "#1C1917", cardBg: "#FFFFFF", border: "#E7E5E4" },
  minimal_dark: { bg: "#1C1917", text: "#FAFAF9", cardBg: "#292524", border: "#44403C" },
  ocean: { bg: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", text: "#FFFFFF", cardBg: "rgba(255,255,255,0.15)", border: "rgba(255,255,255,0.2)" },
  sunset: { bg: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)", text: "#FFFFFF", cardBg: "rgba(255,255,255,0.15)", border: "rgba(255,255,255,0.2)" },
  forest: { bg: "linear-gradient(135deg, #11998e 0%, #38ef7d 100%)", text: "#FFFFFF", cardBg: "rgba(255,255,255,0.15)", border: "rgba(255,255,255,0.2)" },
};

export default function SubPage() {
  const params = useParams();
  const username = params.username as string;
  const slug = params.slug as string;

  const pageData = useQuery(api.pages.getPageBySlug, { username, slug });
  const links = useQuery(
    api.pages.getPublicPageLinks,
    pageData ? { pageId: pageData._id } : "skip"
  );
  
  const recordPageView = useMutation(api.analytics.recordPageView);
  const recordPageLinkClick = useMutation(api.analytics.recordPageLinkClick);

  const handleLinkClick = useCallback(async (linkId: Id<"pageLinks">, url: string) => {
    const referrer = typeof document !== "undefined" ? document.referrer : undefined;
    const device = getDeviceType();
    await recordPageLinkClick({ pageLinkId: linkId, referrer: referrer || undefined, device });
    window.open(url, "_blank");
  }, [recordPageLinkClick]);

  useEffect(() => {
    if (pageData) {
      const referrer = typeof document !== "undefined" ? document.referrer : undefined;
      const device = getDeviceType();
      recordPageView({ username, pageSlug: slug, referrer: referrer || undefined, device });
    }
  }, [pageData, username, slug, recordPageView]);

  if (pageData === undefined) {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center">
        <div className="animate-pulse space-y-4 text-center">
          <div className="w-20 h-20 bg-border rounded-full mx-auto" />
          <div className="h-6 bg-border rounded w-32 mx-auto" />
        </div>
      </div>
    );
  }

  if (pageData === null) {
    return (
      <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center p-6">
        <div className="text-center">
          <h1 className="text-2xl font-display font-bold mb-2">Page Not Found</h1>
          <p className="text-text-secondary mb-6">This page doesn&apos;t exist or is private.</p>
          <Link
            href="/"
            className="inline-flex px-6 py-3 bg-accent text-white rounded-xl font-medium hover:bg-accent-hover transition-colors"
          >
            Create your own
          </Link>
        </div>
      </div>
    );
  }

  const { user } = pageData;
  const theme = THEMES[pageData.theme.name] || THEMES.minimal_light;
  const accentColor = pageData.theme.accentColor;

  const getButtonStyle = (isPrimary: boolean) => {
    const baseStyles = "w-full p-4 rounded-2xl text-center font-medium transition-all hover:scale-[1.02]";
    
    if (isPrimary) {
      return `${baseStyles} text-white`;
    }

    switch (pageData.theme.buttonStyle) {
      case "outline":
        return `${baseStyles} bg-transparent border-2`;
      case "soft":
        return `${baseStyles} bg-opacity-10`;
      default:
        return baseStyles;
    }
  };

  return (
    <div
      className="min-h-screen py-12 px-4"
      style={{ background: theme.bg, color: theme.text }}
    >
      <div className="max-w-md mx-auto">
        {/* Profile */}
        <div className="text-center mb-8">
          {pageData.theme.showAvatar && user.avatarUrl && (
            <div
              className="w-24 h-24 rounded-full mx-auto mb-4 bg-cover bg-center border-4"
              style={{
                backgroundImage: `url(${user.avatarUrl})`,
                borderColor: accentColor,
              }}
            />
          )}
          {pageData.theme.showAvatar && !user.avatarUrl && (
            <div
              className="w-24 h-24 rounded-full mx-auto mb-4 flex items-center justify-center text-3xl font-bold"
              style={{ backgroundColor: accentColor, color: "#FFFFFF" }}
            >
              {user.displayName.charAt(0).toUpperCase()}
            </div>
          )}
          <h1 className="text-2xl font-display font-bold">{pageData.title}</h1>
          {pageData.theme.showUsername && (
            <p className="opacity-70">@{user.username}</p>
          )}
          {pageData.bio && (
            <p className="mt-3 opacity-80 max-w-xs mx-auto">{pageData.bio}</p>
          )}
        </div>

        {/* Links */}
        <div className="space-y-3">
          {links?.map((link) => {
            const blockType = link.linkType || "link";
            
            if (blockType === "divider") {
              return (
                <div key={link._id} className="py-2">
                  <div className="border-t" style={{ borderColor: theme.border }} />
                </div>
              );
            }
            
            if (blockType === "header") {
              return (
                <h3 
                  key={link._id}
                  className="text-lg font-semibold pt-4 pb-1 text-center"
                >
                  {link.title}
                </h3>
              );
            }
            
            if (blockType === "text") {
              return (
                <p key={link._id} className="text-sm opacity-80 text-center px-4">
                  {link.title}
                </p>
              );
            }
            
            return (
              <button
                key={link._id}
                onClick={() => handleLinkClick(link._id, link.url)}
                className={getButtonStyle(link.isPrimary)}
                style={{
                  backgroundColor: link.isPrimary ? accentColor : theme.cardBg,
                  borderColor: pageData.theme.buttonStyle === "outline" ? theme.border : "transparent",
                  color: link.isPrimary ? "#FFFFFF" : theme.text,
                }}
              >
                {link.title}
              </button>
            );
          })}
        </div>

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
  );
}
