"use client";

import { useState, useEffect } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Link from "next/link";

function ArrowRightIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  );
}

function LinkIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}

function EyeIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function ClickIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
    </svg>
  );
}

function TrendUpIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  );
}

function TrendDownIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="23 18 13.5 8.5 8.5 13.5 1 6" />
      <polyline points="17 18 23 18 23 12" />
    </svg>
  );
}

function Sparkline({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(...data, 1);
  return (
    <div className="flex items-end gap-[2px] h-8">
      {data.slice(-7).map((val, i) => (
        <div
          key={i}
          className={`w-1.5 rounded-t ${color}`}
          style={{ height: `${Math.max((val / max) * 100, 8)}%` }}
        />
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const user = useQuery(api.users.getCurrentUser);
  const links = useQuery(api.links.getUserLinks, {});
  const analytics = useQuery(api.analytics.getAnalyticsSummary, { range: "7d" });
  const [baseUrl, setBaseUrl] = useState("");

  useEffect(() => {
    setBaseUrl(window.location.origin);
  }, []);

  if (!user) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-border rounded w-48 mb-8" />
        <div className="grid grid-cols-3 gap-6 mb-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-border rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  const viewsChange = analytics?.viewsChange ?? 0;
  const clicksChange = analytics?.clicksChange ?? 0;
  const viewsPositive = viewsChange >= 0;
  const clicksPositive = clicksChange >= 0;

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold">
          Welcome back, {user.displayName.split(" ")[0]}
        </h1>
        <p className="text-text-secondary mt-1">
          Here&apos;s how your page is doing
        </p>
      </div>

      {/* Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-bg-secondary rounded-2xl border border-border p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple/10 flex items-center justify-center text-purple">
                <EyeIcon />
              </div>
              <span className="text-text-secondary text-sm">Page Views</span>
            </div>
            {analytics?.dailyData && (
              <Sparkline 
                data={analytics.dailyData.map(d => d.views)} 
                color="bg-purple" 
              />
            )}
          </div>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-3xl font-display font-bold">
                {analytics?.viewsInRange ?? 0}
              </p>
              <p className="text-text-secondary text-sm mt-1">Last 7 days</p>
            </div>
            {analytics && (
              <div className={`flex items-center gap-1 text-sm ${viewsPositive ? "text-green-500" : "text-red-500"}`}>
                {viewsPositive ? <TrendUpIcon /> : <TrendDownIcon />}
                <span>{viewsPositive ? "+" : ""}{viewsChange}%</span>
              </div>
            )}
          </div>
        </div>

        <div className="bg-bg-secondary rounded-2xl border border-border p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-mint/10 flex items-center justify-center text-mint">
                <ClickIcon />
              </div>
              <span className="text-text-secondary text-sm">Link Clicks</span>
            </div>
            {analytics?.dailyData && (
              <Sparkline 
                data={analytics.dailyData.map(d => d.clicks)} 
                color="bg-mint" 
              />
            )}
          </div>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-3xl font-display font-bold">
                {analytics?.clicksInRange ?? 0}
              </p>
              <p className="text-text-secondary text-sm mt-1">Last 7 days</p>
            </div>
            {analytics && (
              <div className={`flex items-center gap-1 text-sm ${clicksPositive ? "text-green-500" : "text-red-500"}`}>
                {clicksPositive ? <TrendUpIcon /> : <TrendDownIcon />}
                <span>{clicksPositive ? "+" : ""}{clicksChange}%</span>
              </div>
            )}
          </div>
        </div>

        <div className="bg-bg-secondary rounded-2xl border border-border p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-accent-soft flex items-center justify-center text-accent">
              <LinkIcon />
            </div>
            <span className="text-text-secondary text-sm">Active Links</span>
          </div>
          <p className="text-3xl font-display font-bold">
            {links?.filter((l) => l.isVisible).length ?? 0}
          </p>
          <p className="text-text-secondary text-sm mt-1">
            of {links?.length ?? 0} total
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <Link
          href="/links"
          className="group bg-bg-secondary rounded-2xl border border-border p-6 hover:border-accent transition-colors"
        >
          <h3 className="font-display font-semibold text-lg mb-2">Manage Links</h3>
          <p className="text-text-secondary text-sm mb-4">
            Add, edit, or reorder your links
          </p>
          <span className="inline-flex items-center gap-2 text-accent text-sm font-medium group-hover:gap-3 transition-all">
            Go to links <ArrowRightIcon className="w-4 h-4" />
          </span>
        </Link>

        <Link
          href="/appearance"
          className="group bg-bg-secondary rounded-2xl border border-border p-6 hover:border-accent transition-colors"
        >
          <h3 className="font-display font-semibold text-lg mb-2">Customize Look</h3>
          <p className="text-text-secondary text-sm mb-4">
            Change theme, colors, and style
          </p>
          <span className="inline-flex items-center gap-2 text-accent text-sm font-medium group-hover:gap-3 transition-all">
            Customize <ArrowRightIcon className="w-4 h-4" />
          </span>
        </Link>

        <Link
          href="/analytics"
          className="group bg-bg-secondary rounded-2xl border border-border p-6 hover:border-accent transition-colors"
        >
          <h3 className="font-display font-semibold text-lg mb-2">View Analytics</h3>
          <p className="text-text-secondary text-sm mb-4">
            See detailed stats and insights
          </p>
          <span className="inline-flex items-center gap-2 text-accent text-sm font-medium group-hover:gap-3 transition-all">
            View stats <ArrowRightIcon className="w-4 h-4" />
          </span>
        </Link>
      </div>

      {/* Your Page Link */}
      <div className="bg-gradient-to-r from-accent to-[#C94B3C] rounded-2xl p-6 text-white">
        <h3 className="font-display font-semibold text-lg mb-2">Your BioBear Page</h3>
        <p className="text-white/80 text-sm mb-4">
          Share this link with your audience
        </p>
        <div className="flex items-center gap-4">
          <code className="flex-1 bg-white/10 rounded-xl px-4 py-3 text-sm font-mono truncate">
            {baseUrl}/{user.username}
          </code>
          <a
            href={`${baseUrl}/${user.username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 bg-white text-accent rounded-xl font-medium hover:bg-white/90 transition-colors shrink-0"
          >
            Visit
          </a>
        </div>
      </div>
    </div>
  );
}
