import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/sidebar";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "DAP Marketing Hub",
  description: "Pilotage marketing de Degauquier & Partners — Content Studio + Newsletter Studio",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body>
        <div className="flex h-screen overflow-hidden">
          <Sidebar />
          <main className="flex-1 overflow-y-auto lg:ml-72">
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
              {children}
            </div>
          </main>
        </div>
        <Toaster position="bottom-right" richColors />
      </body>
    </html>
  );
}
