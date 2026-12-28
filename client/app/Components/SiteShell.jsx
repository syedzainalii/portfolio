"use client";

import Footer from "./Footer";
import Navbar from "./Navbar";
import { useTheme } from "./ThemeProvider";
import { usePathname } from "next/navigation";

export default function SiteShell({ children }) {
  const { isDarkMode, setIsDarkMode } = useTheme();
  const pathname = usePathname();
  const isStandaloneProject = pathname === "/project/daymark" || pathname.startsWith("/project/daymark/");

  if (isStandaloneProject) {
    return (
      <main className="w-full min-h-screen">
        {children}
      </main>
    );
  }

  return (
    <div className="min-h-screen font-outfit overflow-x-clip flex flex-col">
      <Navbar isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />
      <main className="w-full flex-1">
        {children}
      </main>
      <Footer isDarkMode={isDarkMode} />
    </div>
  );
}
