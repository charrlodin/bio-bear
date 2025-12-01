"use client";

import { SignUpButton, SignInButton, SignedIn, SignedOut } from "@clerk/nextjs";
import Link from "next/link";

function ArrowRight({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  );
}

function LinkIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}

function ChartIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M18 20V10M12 20V4M6 20v-6" />
    </svg>
  );
}

function PaletteIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <circle cx="13.5" cy="6.5" r="0.5" fill="currentColor" />
      <circle cx="17.5" cy="10.5" r="0.5" fill="currentColor" />
      <circle cx="8.5" cy="7.5" r="0.5" fill="currentColor" />
      <circle cx="6.5" cy="12.5" r="0.5" fill="currentColor" />
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.555C21.965 6.012 17.461 2 12 2z" />
    </svg>
  );
}

function ShieldIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-bg-primary noise-bg overflow-hidden">
      {/* Floating Island Nav */}
      <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-50 animate-slide-down">
        <div className="flex items-center gap-2 px-3 py-2 bg-bg-secondary/90 backdrop-blur-xl border border-border rounded-full shadow-sm">
          <div className="px-3 py-1">
            <span className="font-display font-bold text-lg tracking-tight">
              bio<span className="text-accent">bear</span>
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-1 text-sm text-text-secondary">
            <a
              href="#features"
              className="px-4 py-2 hover:text-text-primary transition-colors rounded-full hover:bg-accent-soft"
            >
              Features
            </a>
            <a
              href="https://github.com/charrlodin/bio-bear"
              className="px-4 py-2 hover:text-text-primary transition-colors rounded-full hover:bg-accent-soft"
            >
              GitHub
            </a>
          </div>
          <div className="flex items-center gap-2 pl-2">
            <SignedOut>
              <SignInButton mode="modal" forceRedirectUrl="/dashboard">
                <button className="px-4 py-2 text-sm text-text-secondary hover:text-text-primary transition-colors">
                  Log in
                </button>
              </SignInButton>
              <SignUpButton mode="modal" forceRedirectUrl="/dashboard">
                <button className="px-5 py-2.5 text-sm font-semibold bg-accent text-white rounded-full hover:bg-accent-hover transition-colors shadow-sm">
                  Start for free
                </button>
              </SignUpButton>
            </SignedOut>
            <SignedIn>
              <Link
                href="/dashboard"
                className="px-5 py-2.5 text-sm font-semibold bg-accent text-white rounded-full hover:bg-accent-hover transition-colors shadow-sm"
              >
                Dashboard
              </Link>
            </SignedIn>
          </div>
        </div>
      </nav>

      {/* Hero Section - Split Layout */}
      <section className="min-h-screen pt-32 pb-20 px-6 lg:px-12">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column - Typography */}
          <div className="lg:col-span-6 xl:col-span-5 space-y-8">
            <div className="animate-slide-up stagger-1">
              <span className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-accent bg-accent-soft rounded-full">
                Free and open source
              </span>
            </div>

            <h1 className="font-display font-bold text-5xl sm:text-6xl lg:text-7xl leading-[1] tracking-tight animate-slide-up stagger-2">
              All your links,
              <br />
              <span className="text-accent">one simple page</span>
            </h1>

            <p className="text-xl text-text-secondary max-w-md leading-relaxed animate-slide-up stagger-3">
              Share who you are with a single link. Your music, videos, store,
              socials - everything in one beautiful place.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 animate-slide-up stagger-4">
              <SignedOut>
                <SignUpButton mode="modal" forceRedirectUrl="/dashboard">
                  <button className="group flex items-center justify-center gap-3 px-8 py-4 text-base font-semibold bg-accent text-white rounded-full hover:bg-accent-hover transition-all shadow-md hover:shadow-lg">
                    Create your page
                    <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                  </button>
                </SignUpButton>
              </SignedOut>
              <SignedIn>
                <Link
                  href="/dashboard"
                  className="group flex items-center justify-center gap-3 px-8 py-4 text-base font-semibold bg-accent text-white rounded-full hover:bg-accent-hover transition-all shadow-md hover:shadow-lg"
                >
                  Go to Dashboard
                  <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </Link>
              </SignedIn>
            </div>

            <p className="text-sm text-text-secondary animate-slide-up stagger-5">
              Free forever. No credit card needed.
            </p>
          </div>

          {/* Right Column - Phone Mockup */}
          <div className="lg:col-span-6 xl:col-span-7 relative">
            <div className="relative flex justify-center lg:justify-end">
              {/* Glow effects */}
              <div className="absolute top-20 left-10 w-40 h-40 bg-purple/30 rounded-full blur-[80px]" />
              <div className="absolute bottom-20 right-10 w-32 h-32 bg-accent/30 rounded-full blur-[60px]" />

              {/* Phone frame */}
              <div className="relative w-[280px] sm:w-[320px] animate-float">
                <div className="bg-gradient-to-b from-[#2D2A26] to-[#1a1815] rounded-[3rem] p-3 shadow-2xl">
                  <div className="bg-white rounded-[2.5rem] overflow-hidden">
                    {/* Status bar */}
                    <div className="h-8 flex items-center justify-center">
                      <div className="w-24 h-6 bg-text-primary rounded-full" />
                    </div>

                    {/* Content */}
                    <div className="px-6 pb-8 space-y-5">
                      {/* Profile */}
                      <div className="flex flex-col items-center pt-2">
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-accent to-purple p-[3px]">
                          <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden">
                            <div className="w-full h-full bg-gradient-to-br from-accent-soft to-purple/10 flex items-center justify-center">
                              <span className="font-display font-bold text-2xl text-text-primary">
                                S
                              </span>
                            </div>
                          </div>
                        </div>
                        <h3 className="font-display font-bold text-xl mt-3 text-text-primary">
                          @sarah
                        </h3>
                        <p className="text-text-secondary text-sm text-center mt-1">
                          Artist & Musician
                        </p>
                      </div>

                      {/* Links */}
                      <div className="space-y-3">
                        <div className="w-full p-4 bg-accent text-white rounded-2xl text-center font-semibold text-sm shadow-sm">
                          Listen to my new song
                        </div>
                        <div className="w-full p-4 bg-purple/10 border border-purple/20 rounded-2xl text-center font-medium text-sm text-text-primary">
                          Shop prints
                        </div>
                        <div className="w-full p-4 bg-mint/10 border border-mint/20 rounded-2xl text-center font-medium text-sm text-text-primary">
                          Book a session
                        </div>
                        <div className="w-full p-4 bg-bg-primary border border-border rounded-2xl text-center font-medium text-sm text-text-primary">
                          Follow me
                        </div>
                      </div>

                      {/* Footer */}
                      <div className="flex justify-center pt-2">
                        <span className="text-xs text-text-secondary font-display">
                          bio<span className="text-accent">bear</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-6 lg:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-16">
            {/* Left - Section title */}
            <div className="lg:col-span-4">
              <h2 className="font-display font-bold text-4xl lg:text-5xl leading-tight">
                Made for
                <br />
                <span className="text-accent">creators like you</span>
              </h2>
              <p className="text-text-secondary mt-4 text-lg">
                Whether you&apos;re an artist, musician, writer, or just someone
                with a lot to share.
              </p>
            </div>

            {/* Right - Feature grid */}
            <div className="lg:col-span-8 grid sm:grid-cols-2 gap-6">
              {[
                {
                  icon: LinkIcon,
                  title: "All your links in one place",
                  desc: "Music, videos, shop, socials - add whatever matters to you. Up to 50 links.",
                  color: "accent",
                },
                {
                  icon: ChartIcon,
                  title: "See who&apos;s clicking",
                  desc: "Simple stats that respect privacy. No creepy tracking, just helpful numbers.",
                  color: "purple",
                },
                {
                  icon: PaletteIcon,
                  title: "Make it yours",
                  desc: "Pick a theme that fits your vibe. Colors, fonts, layout - totally customizable.",
                  color: "mint",
                },
                {
                  icon: ShieldIcon,
                  title: "Your data, your rules",
                  desc: "Open source and privacy-first. We don&apos;t sell your data. Ever.",
                  color: "accent",
                },
              ].map(({ icon: Icon, title, desc, color }) => (
                <div
                  key={title}
                  className="group p-6 bg-bg-secondary rounded-3xl border border-border hover:shadow-lg transition-all duration-300"
                >
                  <div
                    className={`w-12 h-12 flex items-center justify-center rounded-2xl mb-4 ${
                      color === "accent"
                        ? "bg-accent-soft text-accent"
                        : color === "purple"
                          ? "bg-purple/10 text-purple"
                          : "bg-mint/10 text-mint"
                    }`}
                  >
                    <Icon />
                  </div>
                  <h3 className="font-display font-semibold text-xl mb-2">
                    {title}
                  </h3>
                  <p className="text-text-secondary leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 lg:px-12">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-br from-accent to-[#C94B3C] rounded-[2.5rem] p-10 lg:p-16 text-center relative overflow-hidden">
            {/* Decorative shapes */}
            <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full blur-2xl" />

            <div className="relative">
              <h2 className="font-display font-bold text-3xl lg:text-5xl text-white leading-tight">
                Your link is waiting
              </h2>
              <p className="text-lg text-white/80 mt-4 max-w-md mx-auto">
                Join thousands of creators sharing what they love. It only takes
                a minute.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
                <SignedOut>
                  <SignUpButton mode="modal" forceRedirectUrl="/dashboard">
                    <button className="group flex items-center justify-center gap-3 px-8 py-4 text-base font-semibold bg-white text-accent rounded-full hover:bg-white/90 transition-all shadow-lg">
                      Create your free page
                      <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                    </button>
                  </SignUpButton>
                </SignedOut>
                <SignedIn>
                  <Link
                    href="/dashboard"
                    className="group flex items-center justify-center gap-3 px-8 py-4 text-base font-semibold bg-white text-accent rounded-full hover:bg-white/90 transition-all shadow-lg"
                  >
                    Go to Dashboard
                    <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </SignedIn>
              </div>
              <p className="text-sm text-white/60 mt-6">
                biobear.app/<span className="text-white">yourname</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 lg:px-12 border-t border-border">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <span className="font-display font-bold text-lg">
            bio<span className="text-accent">bear</span>
          </span>
          <div className="flex items-center gap-8 text-sm text-text-secondary">
            <a href="#" className="hover:text-text-primary transition-colors">
              About
            </a>
            <a href="#" className="hover:text-text-primary transition-colors">
              Privacy
            </a>
            <a
              href="https://github.com"
              className="hover:text-text-primary transition-colors"
            >
              GitHub
            </a>
          </div>
          <p className="text-sm text-text-secondary">Free forever</p>
        </div>
      </footer>
    </div>
  );
}
