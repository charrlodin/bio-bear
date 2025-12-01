"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { LINK_ICONS, getLinkIcon } from "@/components/LinkIcons";

function PlusIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function GripIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <circle cx="9" cy="6" r="1.5" />
      <circle cx="15" cy="6" r="1.5" />
      <circle cx="9" cy="12" r="1.5" />
      <circle cx="15" cy="12" r="1.5" />
      <circle cx="9" cy="18" r="1.5" />
      <circle cx="15" cy="18" r="1.5" />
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

function EyeIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

function StarIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

interface LinkData {
  _id: Id<"links">;
  linkType?: "link" | "header" | "divider" | "text";
  title: string;
  url: string;
  icon?: string;
  isVisible: boolean;
  isPrimary: boolean;
  position: number;
  startsAt?: number;
  endsAt?: number;
}

function CalendarIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function ChevronUpIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="18 15 12 9 6 15" />
    </svg>
  );
}

function ChevronDownIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function LinkCard({
  link,
  onUpdate,
  onDelete,
  onToggleVisibility,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast,
}: {
  link: LinkData;
  onUpdate: (id: Id<"links">, data: { title?: string; url?: string; isPrimary?: boolean; icon?: string; startsAt?: number | null; endsAt?: number | null }) => void;
  onDelete: (id: Id<"links">) => void;
  onToggleVisibility: (id: Id<"links">, isVisible: boolean) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  isFirst: boolean;
  isLast: boolean;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(link.title);
  const [url, setUrl] = useState(link.url);
  const [icon, setIcon] = useState(link.icon || "none");
  const [showScheduling, setShowScheduling] = useState(false);
  const [startsAt, setStartsAt] = useState(link.startsAt ? new Date(link.startsAt).toISOString().slice(0, 16) : "");
  const [endsAt, setEndsAt] = useState(link.endsAt ? new Date(link.endsAt).toISOString().slice(0, 16) : "");

  const handleSave = () => {
    onUpdate(link._id, { 
      title, 
      url, 
      icon: icon === "none" ? "" : icon,
      startsAt: startsAt ? new Date(startsAt).getTime() : null,
      endsAt: endsAt ? new Date(endsAt).getTime() : null,
    });
    setIsEditing(false);
  };
  
  const isScheduled = link.startsAt || link.endsAt;
  const now = Date.now();
  const isUpcoming = link.startsAt && link.startsAt > now;
  const isExpired = link.endsAt && link.endsAt < now;

  const LinkIcon = getLinkIcon(link.icon);
  const blockType = link.linkType || "link";

  // Divider block (minimal UI)
  if (blockType === "divider") {
    return (
      <div className="bg-bg-secondary rounded-2xl border border-border p-3 transition-all">
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <button 
              onClick={onMoveUp} 
              disabled={isFirst}
              className="p-0.5 text-text-secondary hover:text-text-primary disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronUpIcon className="w-4 h-4" />
            </button>
            <button 
              onClick={onMoveDown} 
              disabled={isLast}
              className="p-0.5 text-text-secondary hover:text-text-primary disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronDownIcon className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 border-t border-border"></div>
          <button
            onClick={() => onToggleVisibility(link._id, !link.isVisible)}
            className={`p-2 rounded-lg transition-colors ${
              link.isVisible ? "text-mint" : "text-text-secondary"
            }`}
          >
            {link.isVisible ? <EyeIcon className="w-4 h-4" /> : <EyeOffIcon className="w-4 h-4" />}
          </button>
          <button
            onClick={() => onDelete(link._id)}
            className="p-2 rounded-lg text-text-secondary hover:text-red-500 transition-colors"
          >
            <TrashIcon className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // Header and text blocks (simpler editing)
  if (blockType === "header" || blockType === "text") {
    return (
      <div className="bg-bg-secondary rounded-2xl border border-border p-4 transition-all">
        <div className="flex items-start gap-3">
          <div className="flex flex-col mt-1">
            <button 
              onClick={onMoveUp} 
              disabled={isFirst}
              className="p-0.5 text-text-secondary hover:text-text-primary disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronUpIcon className="w-4 h-4" />
            </button>
            <button 
              onClick={onMoveDown} 
              disabled={isLast}
              className="p-0.5 text-text-secondary hover:text-text-primary disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronDownIcon className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 min-w-0">
            {isEditing ? (
              <div className="space-y-3">
                {blockType === "header" ? (
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Section header"
                    className="w-full px-4 py-2 bg-bg-primary border border-border rounded-xl text-sm font-semibold focus:outline-none focus:border-accent"
                  />
                ) : (
                  <textarea
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Text content..."
                    rows={3}
                    className="w-full px-4 py-2 bg-bg-primary border border-border rounded-xl text-sm focus:outline-none focus:border-accent resize-none"
                  />
                )}
                <div className="flex gap-2">
                  <button
                    onClick={() => { onUpdate(link._id, { title }); setIsEditing(false); }}
                    className="px-4 py-2 bg-accent text-white rounded-xl text-sm font-medium hover:bg-accent-hover transition-colors"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => { setTitle(link.title); setIsEditing(false); }}
                    className="px-4 py-2 bg-bg-primary border border-border rounded-xl text-sm font-medium hover:border-text-secondary transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button onClick={() => setIsEditing(true)} className="w-full text-left">
                <p className={blockType === "header" ? "font-semibold text-lg" : "text-text-secondary text-sm"}>
                  {link.title}
                </p>
                <span className="text-xs text-text-secondary mt-1 inline-block capitalize">{blockType}</span>
              </button>
            )}
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => onToggleVisibility(link._id, !link.isVisible)}
              className={`p-2 rounded-lg transition-colors ${
                link.isVisible ? "text-mint" : "text-text-secondary"
              }`}
            >
              {link.isVisible ? <EyeIcon className="w-4 h-4" /> : <EyeOffIcon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => onDelete(link._id)}
              className="p-2 rounded-lg text-text-secondary hover:text-red-500 transition-colors"
            >
              <TrashIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Regular link
  return (
    <div
      className={`bg-bg-secondary rounded-2xl border ${
        link.isPrimary ? "border-accent" : "border-border"
      } p-4 transition-all`}
    >
      <div className="flex items-start gap-3">
        <div className="flex flex-col mt-1">
          <button 
            onClick={onMoveUp} 
            disabled={isFirst}
            className="p-0.5 text-text-secondary hover:text-text-primary disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronUpIcon className="w-4 h-4" />
          </button>
          <button 
            onClick={onMoveDown} 
            disabled={isLast}
            className="p-0.5 text-text-secondary hover:text-text-primary disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronDownIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 min-w-0">
          {isEditing ? (
            <div className="space-y-3">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Link title"
                className="w-full px-4 py-2 bg-bg-primary border border-border rounded-xl text-sm focus:outline-none focus:border-accent"
              />
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-4 py-2 bg-bg-primary border border-border rounded-xl text-sm focus:outline-none focus:border-accent"
              />
              <div>
                <label className="block text-xs text-text-secondary mb-1">Icon</label>
                <div className="flex flex-wrap gap-1">
                  {Object.entries(LINK_ICONS).map(([key, { label, icon: Icon }]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setIcon(key)}
                      className={`p-2 rounded-lg border transition-colors ${
                        icon === key
                          ? "border-accent bg-accent-soft text-accent"
                          : "border-border hover:border-accent/50"
                      }`}
                      title={label}
                    >
                      {key === "none" ? (
                        <span className="w-4 h-4 block text-xs">—</span>
                      ) : (
                        <Icon className="w-4 h-4" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => setShowScheduling(!showScheduling)}
                  className={`flex items-center gap-2 text-xs ${showScheduling || startsAt || endsAt ? "text-accent" : "text-text-secondary"} hover:text-accent`}
                >
                  <CalendarIcon className="w-4 h-4" />
                  {showScheduling || startsAt || endsAt ? "Scheduling" : "Add schedule"}
                </button>
                {showScheduling && (
                  <div className="mt-2 p-3 bg-bg-primary rounded-xl space-y-2">
                    <div>
                      <label className="block text-xs text-text-secondary mb-1">Starts at (optional)</label>
                      <input
                        type="datetime-local"
                        value={startsAt}
                        onChange={(e) => setStartsAt(e.target.value)}
                        className="w-full px-3 py-2 bg-bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:border-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-text-secondary mb-1">Ends at (optional)</label>
                      <input
                        type="datetime-local"
                        value={endsAt}
                        onChange={(e) => setEndsAt(e.target.value)}
                        className="w-full px-3 py-2 bg-bg-secondary border border-border rounded-lg text-sm focus:outline-none focus:border-accent"
                      />
                    </div>
                    {(startsAt || endsAt) && (
                      <button
                        type="button"
                        onClick={() => { setStartsAt(""); setEndsAt(""); }}
                        className="text-xs text-red-500 hover:underline"
                      >
                        Clear schedule
                      </button>
                    )}
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleSave}
                  className="px-4 py-2 bg-accent text-white rounded-xl text-sm font-medium hover:bg-accent-hover transition-colors"
                >
                  Save
                </button>
                <button
                  onClick={() => {
                    setTitle(link.title);
                    setUrl(link.url);
                    setIcon(link.icon || "none");
                    setStartsAt(link.startsAt ? new Date(link.startsAt).toISOString().slice(0, 16) : "");
                    setEndsAt(link.endsAt ? new Date(link.endsAt).toISOString().slice(0, 16) : "");
                    setShowScheduling(false);
                    setIsEditing(false);
                  }}
                  className="px-4 py-2 bg-bg-primary border border-border rounded-xl text-sm font-medium hover:border-text-secondary transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="w-full text-left flex items-center gap-3"
            >
              {LinkIcon && (
                <div className="w-8 h-8 rounded-lg bg-bg-primary border border-border flex items-center justify-center flex-shrink-0">
                  <LinkIcon className="w-4 h-4" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-medium truncate">{link.title}</p>
                <p className="text-text-secondary text-sm truncate">{link.url}</p>
                {isScheduled && (
                  <p className={`text-xs mt-1 ${isExpired ? "text-red-500" : isUpcoming ? "text-amber-500" : "text-mint"}`}>
                    {isExpired ? "Expired" : isUpcoming ? `Starts ${new Date(link.startsAt!).toLocaleDateString()}` : link.endsAt ? `Ends ${new Date(link.endsAt).toLocaleDateString()}` : "Scheduled"}
                  </p>
                )}
              </div>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => onUpdate(link._id, { isPrimary: !link.isPrimary })}
            className={`p-2 rounded-lg transition-colors ${
              link.isPrimary
                ? "text-accent bg-accent-soft"
                : "text-text-secondary hover:text-text-primary hover:bg-bg-primary"
            }`}
            title={link.isPrimary ? "Remove highlight" : "Highlight link"}
          >
            <StarIcon className="w-4 h-4" />
          </button>
          <button
            onClick={() => onToggleVisibility(link._id, !link.isVisible)}
            className={`p-2 rounded-lg transition-colors ${
              link.isVisible
                ? "text-text-secondary hover:text-text-primary hover:bg-bg-primary"
                : "text-text-secondary/50 bg-bg-primary"
            }`}
            title={link.isVisible ? "Hide link" : "Show link"}
          >
            {link.isVisible ? <EyeIcon className="w-4 h-4" /> : <EyeOffIcon className="w-4 h-4" />}
          </button>
          <button
            onClick={() => onDelete(link._id)}
            className="p-2 rounded-lg text-text-secondary hover:text-red-500 hover:bg-red-50 transition-colors"
            title="Delete link"
          >
            <TrashIcon className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function AddLinkForm({ onAdd }: { onAdd: (title: string, url: string) => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    try {
      new URL(url);
    } catch {
      setError("Please enter a valid URL");
      return;
    }

    onAdd(title.trim(), url);
    setTitle("");
    setUrl("");
    setIsOpen(false);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-bg-secondary border-2 border-dashed border-border rounded-2xl text-text-secondary hover:text-text-primary hover:border-accent transition-colors"
      >
        <PlusIcon className="w-5 h-5" />
        Add new link
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-bg-secondary rounded-2xl border border-border p-6">
      <h3 className="font-display font-semibold text-lg mb-4">Add new link</h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="My awesome link"
            className="w-full px-4 py-3 bg-bg-primary border border-border rounded-xl focus:outline-none focus:border-accent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">URL</label>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://..."
            className="w-full px-4 py-3 bg-bg-primary border border-border rounded-xl focus:outline-none focus:border-accent"
          />
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <div className="flex gap-3">
          <button
            type="submit"
            className="flex-1 px-6 py-3 bg-accent text-white rounded-xl font-medium hover:bg-accent-hover transition-colors"
          >
            Add link
          </button>
          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              setTitle("");
              setUrl("");
              setError("");
            }}
            className="px-6 py-3 bg-bg-primary border border-border rounded-xl font-medium hover:border-text-secondary transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </form>
  );
}

function TypeIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="4 7 4 4 20 4 20 7" />
      <line x1="9" y1="20" x2="15" y2="20" />
      <line x1="12" y1="4" x2="12" y2="20" />
    </svg>
  );
}

function MinusIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function AlignLeftIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="17" y1="10" x2="3" y2="10" />
      <line x1="21" y1="6" x2="3" y2="6" />
      <line x1="21" y1="14" x2="3" y2="14" />
      <line x1="17" y1="18" x2="3" y2="18" />
    </svg>
  );
}

export default function LinksPage() {
  const links = useQuery(api.links.getUserLinks, {});
  const createLink = useMutation(api.links.createLink);
  const createBlock = useMutation(api.links.createBlock);
  const updateLink = useMutation(api.links.updateLink);
  const deleteLink = useMutation(api.links.deleteLink);
  const toggleVisibility = useMutation(api.links.toggleVisibility);
  const reorderLinks = useMutation(api.links.reorderLinks);

  const handleAddLink = async (title: string, url: string) => {
    await createLink({ title, url });
  };

  const handleAddBlock = async (blockType: "header" | "divider" | "text", title: string) => {
    await createBlock({ blockType, title });
  };

  const handleUpdateLink = async (
    id: Id<"links">,
    data: { title?: string; url?: string; isPrimary?: boolean; icon?: string; startsAt?: number | null; endsAt?: number | null }
  ) => {
    await updateLink({ linkId: id, ...data });
  };

  const handleMoveLink = async (index: number, direction: "up" | "down") => {
    if (!links) return;
    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= links.length) return;
    
    const newOrder = [...links];
    const [moved] = newOrder.splice(index, 1);
    newOrder.splice(newIndex, 0, moved);
    
    await reorderLinks({ orderedIds: newOrder.map(l => l._id) });
  };

  const handleDeleteLink = async (id: Id<"links">) => {
    if (confirm("Are you sure you want to delete this link?")) {
      await deleteLink({ linkId: id });
    }
  };

  const handleToggleVisibility = async (id: Id<"links">, isVisible: boolean) => {
    await toggleVisibility({ linkId: id, isVisible });
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold">Links</h1>
        <p className="text-text-secondary mt-1">
          Manage your links. Drag to reorder.
        </p>
      </div>

      {/* Links list */}
      <div className="max-w-2xl">
        <div className="space-y-3 mb-6">
          {links === undefined ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-20 bg-border rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : links.length === 0 ? (
            <div className="text-center py-12 text-text-secondary">
              <p>No links yet. Add your first link below.</p>
            </div>
          ) : (
            links.map((link, index) => (
              <LinkCard
                key={link._id}
                link={link as LinkData}
                onUpdate={handleUpdateLink}
                onDelete={handleDeleteLink}
                onToggleVisibility={handleToggleVisibility}
                onMoveUp={() => handleMoveLink(index, "up")}
                onMoveDown={() => handleMoveLink(index, "down")}
                isFirst={index === 0}
                isLast={index === links.length - 1}
              />
            ))
          )}
        </div>

        <AddLinkForm onAdd={handleAddLink} />

        {/* Block type buttons */}
        <div className="mt-4 flex gap-2 justify-center">
          <button
            onClick={() => handleAddBlock("header", "Section Header")}
            className="flex items-center gap-2 px-4 py-2 text-sm text-text-secondary hover:text-text-primary border border-border hover:border-accent rounded-xl transition-colors"
          >
            <TypeIcon className="w-4 h-4" />
            Header
          </button>
          <button
            onClick={() => handleAddBlock("divider", "")}
            className="flex items-center gap-2 px-4 py-2 text-sm text-text-secondary hover:text-text-primary border border-border hover:border-accent rounded-xl transition-colors"
          >
            <MinusIcon className="w-4 h-4" />
            Divider
          </button>
          <button
            onClick={() => handleAddBlock("text", "Add a note or description here...")}
            className="flex items-center gap-2 px-4 py-2 text-sm text-text-secondary hover:text-text-primary border border-border hover:border-accent rounded-xl transition-colors"
          >
            <AlignLeftIcon className="w-4 h-4" />
            Text Block
          </button>
        </div>

        {links && links.length > 0 && (
          <p className="text-center text-text-secondary text-sm mt-6">
            {links.length} of 50 items used
          </p>
        )}
      </div>
    </div>
  );
}
