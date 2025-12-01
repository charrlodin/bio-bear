"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import Link from "next/link";

function PlusIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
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

function TrashIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  );
}

function ExternalLinkIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}

function EditIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

export default function PagesPage() {
  const user = useQuery(api.users.getCurrentUser);
  const pages = useQuery(api.pages.getUserPages);
  const createPage = useMutation(api.pages.createPage);
  const deletePage = useMutation(api.pages.deletePage);
  const setDefaultPage = useMutation(api.pages.setDefaultPage);

  const [showCreate, setShowCreate] = useState(false);
  const [newSlug, setNewSlug] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [error, setError] = useState("");
  const [baseUrl, setBaseUrl] = useState("");

  useEffect(() => {
    setBaseUrl(window.location.origin);
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (!newSlug.trim() || !newTitle.trim()) {
      setError("Please fill in all fields");
      return;
    }

    try {
      await createPage({ slug: newSlug, title: newTitle });
      setShowCreate(false);
      setNewSlug("");
      setNewTitle("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create page");
    }
  };

  const handleDelete = async (pageId: Id<"pages">) => {
    if (!confirm("Delete this page and all its links?")) return;
    await deletePage({ pageId });
  };

  const handleSetDefault = async (pageId: Id<"pages">) => {
    await setDefaultPage({ pageId });
  };

  if (!user || pages === undefined) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-border rounded w-48 mb-8" />
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-24 bg-border rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold">Pages</h1>
        <p className="text-text-secondary mt-1">
          Create multiple bio pages for different purposes
        </p>
      </div>

      {/* Pages List */}
      <div className="space-y-4 mb-6">
        {pages.length === 0 ? (
          <div className="text-center py-12 bg-bg-secondary rounded-2xl border border-border">
            <p className="text-text-secondary mb-4">No pages yet. Create your first one!</p>
          </div>
        ) : (
          pages.map((page) => (
            <div
              key={page._id}
              className={`bg-bg-secondary rounded-2xl border p-5 ${
                page.isDefault ? "border-accent" : "border-border"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-lg truncate">{page.title}</h3>
                    {page.isDefault && (
                      <span className="text-xs px-2 py-0.5 bg-accent/10 text-accent rounded-full">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="text-text-secondary text-sm mt-1">
                    {baseUrl}/{user.username}/{page.slug}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {!page.isDefault && (
                    <button
                      onClick={() => handleSetDefault(page._id)}
                      className="p-2 rounded-lg text-text-secondary hover:text-accent hover:bg-accent/10 transition-colors"
                      title="Set as default"
                    >
                      <StarIcon className="w-4 h-4" />
                    </button>
                  )}
                  <Link
                    href={`/pages/${page._id}`}
                    className="p-2 rounded-lg text-text-secondary hover:text-accent hover:bg-accent/10 transition-colors"
                    title="Edit page"
                  >
                    <EditIcon className="w-4 h-4" />
                  </Link>
                  <a
                    href={`/${user.username}/${page.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg text-text-secondary hover:text-accent hover:bg-accent/10 transition-colors"
                    title="View page"
                  >
                    <ExternalLinkIcon className="w-4 h-4" />
                  </a>
                  <button
                    onClick={() => handleDelete(page._id)}
                    className="p-2 rounded-lg text-text-secondary hover:text-red-500 hover:bg-red-50 transition-colors"
                    title="Delete page"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {page.bio && (
                <p className="text-text-secondary text-sm mt-2 line-clamp-2">{page.bio}</p>
              )}
            </div>
          ))
        )}
      </div>

      {/* Create New Page */}
      {showCreate ? (
        <form onSubmit={handleCreate} className="bg-bg-secondary rounded-2xl border border-border p-6">
          <h3 className="font-display font-semibold text-lg mb-4">Create new page</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Page Title</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="My Business Links"
                className="w-full px-4 py-3 bg-bg-primary border border-border rounded-xl focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">URL Slug</label>
              <div className="flex items-center gap-2">
                <span className="text-text-secondary text-sm">
                  /{user.username}/
                </span>
                <input
                  type="text"
                  value={newSlug}
                  onChange={(e) => setNewSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                  placeholder="business"
                  className="flex-1 px-4 py-3 bg-bg-primary border border-border rounded-xl focus:outline-none focus:border-accent"
                />
              </div>
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <div className="flex gap-3">
              <button
                type="submit"
                className="flex-1 px-6 py-3 bg-accent text-white rounded-xl font-medium hover:bg-accent-hover transition-colors"
              >
                Create Page
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCreate(false);
                  setNewSlug("");
                  setNewTitle("");
                  setError("");
                }}
                className="px-6 py-3 bg-bg-primary border border-border rounded-xl font-medium hover:border-text-secondary transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      ) : (
        <button
          onClick={() => setShowCreate(true)}
          disabled={pages.length >= 5}
          className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-bg-secondary border-2 border-dashed border-border rounded-2xl text-text-secondary hover:text-text-primary hover:border-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <PlusIcon className="w-5 h-5" />
          {pages.length >= 5 ? "Maximum 5 pages" : "Create new page"}
        </button>
      )}

      {pages.length > 0 && (
        <p className="text-center text-text-secondary text-sm mt-6">
          {pages.length} of 5 pages used
        </p>
      )}
    </div>
  );
}
