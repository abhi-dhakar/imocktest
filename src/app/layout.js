import "./globals.css";
import { Inter, Sora } from "next/font/google";
import PublicBottomNav from "@/components/PublicBottomNav";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  weight: ["400", "500", "600", "700", "800", "900"],
});

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap",
  weight: ["500", "600", "700", "800"],
});

export const metadata = {
  title: "iMockTest - Fail here. Top there. Celebrate everywhere.",
  description:
    "India's most advanced mock test platform with AI analytics and realistic exam simulation.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${sora.variable}`}
    >
      <body className="font-sans subpixel-antialiased">
        {children}

        {/* ✅ Public bottom nav — auto-hides on dashboard/admin/auth pages */}
        <PublicBottomNav />
      </body>
    </html>
  );
}
