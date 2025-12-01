"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useParams } from "next/navigation";
import Link from "next/link";

function ArrowLeftIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  );
}

function PlusIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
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
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

export default function PageEditorPage() {
  const params = useParams();
  const pageId = params.pageId as Id<"pages">;

  const page = useQuery(api.pages.getPage, { pageId });
  const links = useQuery(api.pages.getPageLinks, { pageId });
  const user = useQuery(api.users.getCurrentUser);
  
  const updatePage = useMutation(api.pages.updatePage);
  const createPageLink = useMutation(api.pages.createPageLink);
  const updatePageLink = useMutation(api.pages.updatePageLink);
  const deletePageLink = useMutation(api.pages.deletePageLink);

  const [title, setTitle] = useState("");
  const [bio, setBio] = useState("");
  const [slug, setSlug] = useState("");
  const [saving, setSaving] = useState(false);

  const [showAddLink, setShowAddLink] = useState(false);
  const [newLinkTitle, setNewLinkTitle] = useState("");
  const [newLinkUrl, setNewLinkUrl] = useState("");

  useEffect(() => {
    if (page) {
      setTitle(page.title);
      setBio(page.bio || "");
      setSlug(page.slug);
    }
  }, [page]);

  const handleSave = async () => {
    setSaving(true);
    await updatePage({ pageId, title, bio, slug });
    setSaving(false);
  };

  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLinkTitle.trim()) return;
    await createPageLink({
      pageId,
      title: newLinkTitle,
      url: newLinkUrl,
      linkType: "link",
    });
    setNewLinkTitle("");
    setNewLinkUrl("");
    setShowAddLink(false);
  };

  const handleAddBlock = async (type: "header" | "divider" | "text") => {
    await createPageLink({
      pageId,
      title: type === "header" ? "Section Header" : type === "text" ? "Text content" : "",
      url: "",
      linkType: type,
    });
  };

  if (!page || !user) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-border rounded w-48 mb-8" />
        <div className="space-y-4">
          <div className="h-32 bg-border rounded-2xl" />
          <div className="h-24 bg-border rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      {/* Header */}
      <div className="mb-8">
        <Link
          href="/pages"
          className="inline-flex items-center gap-2 text-text-secondary hover:text-text-primary mb-4"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Back to pages
        </Link>
        <h1 className="text-3xl font-display font-bold">Edit Page</h1>
      </div>

      {/* Page Settings */}
      <section className="bg-bg-secondary rounded-2xl border border-border p-6 mb-6">
        <h2 className="font-display font-semibold text-lg mb-4">Page Settings</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 bg-bg-primary border border-border rounded-xl focus:outline-none focus:border-accent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 bg-bg-primary border border-border rounded-xl focus:outline-none focus:border-accent resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">URL Slug</label>
            <div className="flex items-center gap-2">
              <span className="text-text-secondary text-sm">/{user.username}/</span>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                className="flex-1 px-4 py-3 bg-bg-primary border border-border rounded-xl focus:outline-none focus:border-accent"
              />
            </div>
          </div>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-3 bg-accent text-white rounded-xl font-medium hover:bg-accent-hover transition-colors disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </section>

      {/* Links Section */}
      <section className="bg-bg-secondary rounded-2xl border border-border p-6">
        <h2 className="font-display font-semibold text-lg mb-4">Page Links</h2>
        
        <div className="space-y-3 mb-4">
          {links?.length === 0 && (
            <p className="text-text-secondary text-center py-8">No links yet</p>
          )}
          {links?.map((link) => (
            <div
              key={link._id}
              className={`bg-bg-primary rounded-xl border p-4 ${
                link.isPrimary ? "border-accent" : "border-border"
              }`}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <p className={`font-medium truncate ${
                    link.linkType === "header" ? "text-lg" : 
                    link.linkType === "divider" ? "text-text-secondary" : ""
                  }`}>
                    {link.linkType === "divider" ? "— Divider —" : link.title}
                  </p>
                  {link.linkType === "link" && link.url && (
                    <p className="text-text-secondary text-sm truncate">{link.url}</p>
                  )}
                  <span className="text-xs text-text-secondary capitalize">{link.linkType || "link"}</span>
                </div>
                <div className="flex items-center gap-1">
                  {link.linkType === "link" && (
                    <button
                      onClick={() => updatePageLink({ linkId: link._id, isPrimary: !link.isPrimary })}
                      className={`p-2 rounded-lg transition-colors ${
                        link.isPrimary ? "text-accent" : "text-text-secondary hover:text-accent"
                      }`}
                    >
                      <StarIcon className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => updatePageLink({ linkId: link._id, isVisible: !link.isVisible })}
                    className={`p-2 rounded-lg transition-colors ${
                      link.isVisible ? "text-mint" : "text-text-secondary"
                    }`}
                  >
                    {link.isVisible ? <EyeIcon className="w-4 h-4" /> : <EyeOffIcon className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => deletePageLink({ linkId: link._id })}
                    className="p-2 rounded-lg text-text-secondary hover:text-red-500 transition-colors"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {showAddLink ? (
          <form onSubmit={handleAddLink} className="bg-bg-primary rounded-xl border border-border p-4 mb-4">
            <div className="space-y-3">
              <input
                type="text"
                value={newLinkTitle}
                onChange={(e) => setNewLinkTitle(e.target.value)}
                placeholder="Link title"
                className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-xl text-sm focus:outline-none focus:border-accent"
              />
              <input
                type="url"
                value={newLinkUrl}
                onChange={(e) => setNewLinkUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-xl text-sm focus:outline-none focus:border-accent"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-accent text-white rounded-xl text-sm font-medium"
                >
                  Add Link
                </button>
                <button
                  type="button"
                  onClick={() => { setShowAddLink(false); setNewLinkTitle(""); setNewLinkUrl(""); }}
                  className="px-4 py-2 bg-bg-secondary border border-border rounded-xl text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setShowAddLink(true)}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-border rounded-xl text-text-secondary hover:text-text-primary hover:border-accent transition-colors"
          >
            <PlusIcon className="w-4 h-4" />
            Add Link
          </button>
        )}

        <div className="mt-3 flex gap-2 justify-center">
          <button
            onClick={() => handleAddBlock("header")}
            className="px-3 py-1.5 text-xs text-text-secondary hover:text-text-primary border border-border hover:border-accent rounded-lg transition-colors"
          >
            + Header
          </button>
          <button
            onClick={() => handleAddBlock("divider")}
            className="px-3 py-1.5 text-xs text-text-secondary hover:text-text-primary border border-border hover:border-accent rounded-lg transition-colors"
          >
            + Divider
          </button>
          <button
            onClick={() => handleAddBlock("text")}
            className="px-3 py-1.5 text-xs text-text-secondary hover:text-text-primary border border-border hover:border-accent rounded-lg transition-colors"
          >
            + Text
          </button>
        </div>
      </section>
    </div>
  );
}
