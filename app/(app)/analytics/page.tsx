"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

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

function PercentIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="19" y1="5" x2="5" y2="19" />
      <circle cx="6.5" cy="6.5" r="2.5" />
      <circle cx="17.5" cy="17.5" r="2.5" />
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

type RangeType = "7d" | "14d" | "30d";

function StatCard({
  title,
  value,
  change,
  icon: Icon,
  color,
  sparkline,
}: {
  title: string;
  value: number | string;
  change?: number;
  icon: React.FC<{ className?: string }>;
  color: string;
  sparkline?: number[];
}) {
  const isPositive = change === undefined ? true : change >= 0;
  const maxSparkline = sparkline ? Math.max(...sparkline, 1) : 1;

  return (
    <div className="bg-bg-secondary rounded-2xl border border-border p-6 relative overflow-hidden">
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
        <span className="text-text-secondary text-sm font-medium">{title}</span>
      </div>
      
      <div className="flex items-end justify-between">
        <div>
          <p className="text-4xl font-display font-bold tracking-tight">{value}</p>
          {change !== undefined && (
            <div className={`flex items-center gap-1 mt-2 text-sm font-medium ${isPositive ? "text-green-500" : "text-red-500"}`}>
              {isPositive ? <TrendUpIcon className="w-4 h-4" /> : <TrendDownIcon className="w-4 h-4" />}
              <span>{isPositive ? "+" : ""}{change}%</span>
              <span className="text-text-secondary font-normal ml-1">vs prev</span>
            </div>
          )}
        </div>
        
        {sparkline && sparkline.length > 0 && (
          <div className="flex items-end gap-[2px] h-12 opacity-50">
            {sparkline.slice(-7).map((val, i) => (
              <div
                key={i}
                className={`w-2 rounded-t ${color.includes("purple") ? "bg-purple" : color.includes("mint") ? "bg-mint" : "bg-coral"}`}
                style={{ height: `${Math.max((val / maxSparkline) * 100, 4)}%` }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function BarChart({ data }: { data: { date: string; views: number; clicks: number }[] }) {
  const maxValue = Math.max(...data.flatMap((d) => [d.views, d.clicks]), 1);
  
  return (
    <div className="relative">
      <div className="flex items-end gap-2 h-48">
        {data.map((item, i) => {
          const dayLabel = new Date(item.date).toLocaleDateString("en-US", { weekday: "short" });
          const dateLabel = new Date(item.date).getDate();
          
          return (
            <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
              <div className="w-full flex gap-1 items-end h-40">
                <div
                  className="flex-1 bg-purple/80 rounded-t transition-all group-hover:bg-purple"
                  style={{ height: `${(item.views / maxValue) * 100}%`, minHeight: item.views > 0 ? "4px" : "0" }}
                  title={`Views: ${item.views}`}
                />
                <div
                  className="flex-1 bg-mint/80 rounded-t transition-all group-hover:bg-mint"
                  style={{ height: `${(item.clicks / maxValue) * 100}%`, minHeight: item.clicks > 0 ? "4px" : "0" }}
                  title={`Clicks: ${item.clicks}`}
                />
              </div>
              <div className="text-center">
                <p className="text-[10px] text-text-secondary">{dayLabel}</p>
                <p className="text-xs font-medium">{dateLabel}</p>
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="flex items-center gap-4 mt-4 justify-center">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-purple rounded" />
          <span className="text-sm text-text-secondary">Views</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-mint rounded" />
          <span className="text-sm text-text-secondary">Clicks</span>
        </div>
      </div>
    </div>
  );
}

function HourlyHeatmap({ data }: { data: number[] }) {
  const maxValue = Math.max(...data, 1);
  
  return (
    <div>
      <div className="grid grid-cols-12 gap-1">
        {data.map((value, hour) => {
          const intensity = value / maxValue;
          const label = hour === 0 ? "12am" : hour === 12 ? "12pm" : hour > 12 ? `${hour - 12}pm` : `${hour}am`;
          
          return (
            <div
              key={hour}
              className="aspect-square rounded-md transition-all hover:scale-110 cursor-pointer"
              style={{
                backgroundColor: `rgba(139, 92, 246, ${Math.max(intensity * 0.9, 0.1)})`,
              }}
              title={`${label}: ${value} events`}
            />
          );
        })}
      </div>
      <div className="flex justify-between mt-2 text-[10px] text-text-secondary">
        <span>12am</span>
        <span>6am</span>
        <span>12pm</span>
        <span>6pm</span>
        <span>11pm</span>
      </div>
    </div>
  );
}

function DeviceBreakdown({ devices }: { devices: Record<string, number> }) {
  const mobile = devices.mobile || 0;
  const desktop = devices.desktop || 0;
  const tablet = devices.tablet || 0;
  const total = mobile + desktop + tablet;
  
  if (total === 0) {
    return (
      <div className="text-center py-8 text-text-secondary">
        <p>No device data yet</p>
      </div>
    );
  }
  
  const items = [
    { name: "Mobile", value: mobile, color: "bg-purple" },
    { name: "Desktop", value: desktop, color: "bg-mint" },
    { name: "Tablet", value: tablet, color: "bg-coral" },
  ].filter((d) => d.value > 0);
  
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.name}>
          <div className="flex justify-between text-sm mb-1">
            <span>{item.name}</span>
            <span className="font-medium">{Math.round((item.value / total) * 100)}%</span>
          </div>
          <div className="h-2 bg-border rounded-full overflow-hidden">
            <div
              className={`h-full ${item.color} rounded-full transition-all`}
              style={{ width: `${(item.value / total) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function TopReferrers({ referrers }: { referrers: { source: string; count: number }[] }) {
  if (referrers.length === 0) {
    return (
      <div className="text-center py-8 text-text-secondary">
        <p>No referrer data yet</p>
      </div>
    );
  }
  
  const maxCount = Math.max(...referrers.map((r) => r.count), 1);
  
  return (
    <div className="space-y-3">
      {referrers.map((referrer, i) => (
        <div key={i} className="flex items-center gap-3">
          <div className="w-6 h-6 rounded bg-bg-primary flex items-center justify-center text-xs font-medium">
            {i + 1}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{referrer.source}</p>
            <div className="h-1.5 bg-border rounded-full mt-1 overflow-hidden">
              <div
                className="h-full bg-purple rounded-full"
                style={{ width: `${(referrer.count / maxCount) * 100}%` }}
              />
            </div>
          </div>
          <span className="text-sm font-medium tabular-nums">{referrer.count}</span>
        </div>
      ))}
    </div>
  );
}

function LinkPerformance({ links }: { links: Array<{ _id: string; title: string; url: string; clicks: number; totalClicks: number; change: number; percentage: number }> }) {
  if (links.length === 0) {
    return (
      <div className="text-center py-8 text-text-secondary">
        <p>No links yet. Add some links to see their performance.</p>
      </div>
    );
  }
  
  return (
    <div className="space-y-3">
      {links.map((link) => {
        const isPositive = link.change >= 0;
        
        return (
          <div
            key={link._id}
            className="flex items-center gap-4 p-4 bg-bg-primary rounded-xl hover:bg-bg-primary/80 transition-colors"
          >
            <div className="min-w-0 flex-1">
              <p className="font-medium truncate">{link.title}</p>
              <p className="text-text-secondary text-sm truncate">{link.url}</p>
            </div>
            
            <div className="w-32 hidden sm:block">
              <div className="h-2 bg-border rounded-full overflow-hidden">
                <div
                  className="h-full bg-coral rounded-full transition-all"
                  style={{ width: `${link.percentage}%` }}
                />
              </div>
            </div>
            
            <div className="text-right min-w-[80px]">
              <p className="font-display font-bold text-lg">{link.clicks}</p>
              <div className={`flex items-center justify-end gap-1 text-xs ${isPositive ? "text-green-500" : "text-red-500"}`}>
                {isPositive ? <TrendUpIcon className="w-3 h-3" /> : <TrendDownIcon className="w-3 h-3" />}
                <span>{isPositive ? "+" : ""}{link.change}%</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function AnalyticsPage() {
  const [range, setRange] = useState<RangeType>("7d");
  const [selectedPage, setSelectedPage] = useState<string>("all");
  
  const pages = useQuery(api.pages.getUserPages);
  const analytics = useQuery(
    api.analytics.getAnalyticsSummary, 
    selectedPage !== "all" 
      ? { range, pageId: selectedPage as never } 
      : { range }
  );
  const linkAnalytics = useQuery(api.analytics.getLinkAnalytics, { range });

  if (!analytics) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-border rounded w-48 mb-8" />
        <div className="grid grid-cols-3 gap-6 mb-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-36 bg-border rounded-2xl" />
          ))}
        </div>
        <div className="h-64 bg-border rounded-2xl" />
      </div>
    );
  }

  const rangeLabel = range === "7d" ? "Last 7 days" : range === "14d" ? "Last 14 days" : "Last 30 days";

  return (
    <div>
      {/* Header with range selector */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold">Analytics</h1>
          <p className="text-text-secondary mt-1">
            Track your page performance
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Page Filter */}
          {pages && pages.length > 0 && (
            <select
              value={selectedPage}
              onChange={(e) => setSelectedPage(e.target.value)}
              className="px-4 py-2 bg-bg-secondary border border-border rounded-xl text-sm font-medium focus:outline-none focus:border-accent"
            >
              <option value="all">All Pages</option>
              {pages.map((page) => (
                <option key={page._id} value={page._id}>
                  {page.title}
                </option>
              ))}
            </select>
          )}
          
          {/* Range Selector */}
          <div className="flex items-center gap-1 bg-bg-secondary p-1 rounded-xl border border-border">
            {(["7d", "14d", "30d"] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  range === r
                    ? "bg-coral text-white"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                {r === "7d" ? "7D" : r === "14d" ? "14D" : "30D"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <StatCard
          title="Total Views"
          value={analytics.viewsInRange}
          change={analytics.viewsChange}
          icon={EyeIcon}
          color="bg-purple/10 text-purple"
          sparkline={analytics.dailyData.map((d) => d.views)}
        />
        <StatCard
          title="Total Clicks"
          value={analytics.clicksInRange}
          change={analytics.clicksChange}
          icon={ClickIcon}
          color="bg-mint/10 text-mint"
          sparkline={analytics.dailyData.map((d) => d.clicks)}
        />
        <StatCard
          title="Click Rate"
          value={`${analytics.ctr}%`}
          change={analytics.ctrChange}
          icon={PercentIcon}
          color="bg-coral/10 text-coral"
        />
      </div>

      {/* Main Chart */}
      <div className="bg-bg-secondary rounded-2xl border border-border p-6 mb-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-display font-semibold text-lg">Traffic Overview</h3>
          <span className="text-text-secondary text-sm">{rangeLabel}</span>
        </div>
        {analytics.dailyData.every((d) => d.views === 0 && d.clicks === 0) ? (
          <div className="h-48 flex items-center justify-center text-text-secondary">
            <div className="text-center">
              <EyeIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No traffic data yet</p>
              <p className="text-sm mt-1">Share your page to start seeing analytics</p>
            </div>
          </div>
        ) : (
          <BarChart data={analytics.dailyData} />
        )}
      </div>

      {/* Secondary Grid */}
      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        {/* Hourly Activity */}
        <div className="bg-bg-secondary rounded-2xl border border-border p-6">
          <h3 className="font-display font-semibold mb-4">Hourly Activity</h3>
          <p className="text-text-secondary text-sm mb-4">When your page gets the most traffic</p>
          {analytics.hourlyData.every((h) => h === 0) ? (
            <div className="h-24 flex items-center justify-center text-text-secondary text-sm">
              No hourly data yet
            </div>
          ) : (
            <HourlyHeatmap data={analytics.hourlyData} />
          )}
        </div>

        {/* Device Breakdown */}
        <div className="bg-bg-secondary rounded-2xl border border-border p-6">
          <h3 className="font-display font-semibold mb-4">Device Breakdown</h3>
          <p className="text-text-secondary text-sm mb-4">Where visitors come from</p>
          <DeviceBreakdown devices={analytics.devices} />
        </div>
      </div>

      {/* Top Referrers */}
      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-bg-secondary rounded-2xl border border-border p-6">
          <h3 className="font-display font-semibold mb-4">Top Referrers</h3>
          <p className="text-text-secondary text-sm mb-4">Where your traffic comes from</p>
          <TopReferrers referrers={analytics.topReferrers} />
        </div>

        {/* Quick Stats */}
        <div className="bg-bg-secondary rounded-2xl border border-border p-6">
          <h3 className="font-display font-semibold mb-4">All Time</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-bg-primary rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple/10 flex items-center justify-center">
                  <EyeIcon className="w-5 h-5 text-purple" />
                </div>
                <span className="font-medium">Total Views</span>
              </div>
              <span className="text-2xl font-display font-bold">{analytics.totalViews}</span>
            </div>
            <div className="flex items-center justify-between p-4 bg-bg-primary rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-mint/10 flex items-center justify-center">
                  <ClickIcon className="w-5 h-5 text-mint" />
                </div>
                <span className="font-medium">Total Clicks</span>
              </div>
              <span className="text-2xl font-display font-bold">{analytics.totalClicks}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Link Performance */}
      <div className="bg-bg-secondary rounded-2xl border border-border p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-coral/10 flex items-center justify-center">
            <LinkIcon className="w-5 h-5 text-coral" />
          </div>
          <div>
            <h3 className="font-display font-semibold">Link Performance</h3>
            <p className="text-text-secondary text-sm">Your top performing links</p>
          </div>
        </div>
        <LinkPerformance links={linkAnalytics || []} />
      </div>
    </div>
  );
}
