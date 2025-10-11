// app/layout.tsx
import type { Metadata, Viewport } from "next";
import "./globals.css";
import HoverUserMenu from "@/components/ui/ProfileMenu";

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#111111" },
  ],
};

export const metadata: Metadata = {
  title: "Scanergy",
  description: "Appliance Energy Scanner",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" }
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Scanergy" }
};

const themeScript = `
(function () {
  try {
    var stored = localStorage.getItem('theme');
    var systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var useDark = stored ? (stored === 'dark') : systemDark;
    document.documentElement.classList.toggle('dark', useDark);
  } catch (_) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const themeScript = `
  (function () {
    try {
      var stored = localStorage.getItem('theme');
      var systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      var useDark = stored ? (stored === 'dark') : systemDark;
      document.documentElement.classList.toggle('dark', useDark);
    } catch (_) {}
  })();
  `;
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
<body className="min-h-dvh bg-background text-foreground">
  <HoverUserMenu />
  <main className="mx-auto max-w-screen-sm">{children}</main>
</body>
    </html>
  );
}
