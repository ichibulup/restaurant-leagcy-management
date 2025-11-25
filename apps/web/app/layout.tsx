import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
// import Provider from "@/state/providers";
import { ThemeProvider } from "next-themes";
import { Provider as StoreProvider }  from "@/components/providers/store";
import { ToasterProvider } from "@/components/providers/toaster";
import { AuthProvider } from "@/components/providers/auth";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});


export const metadata: Metadata = {
  title: "Restaurant Chain Management System",
  description: "Hệ thống quản lý chuỗi nhà hàng đa nền tảng",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // suppressHydrationWarning: theme class (dark/light) may be added on the client
    // by next-themes which can cause a mismatch with the server-rendered HTML.
    // We suppress the hydration warning here and recommend using a cookie-based
    // theme strategy or an inline theme script for a full fix.
    // <html lang="vi" suppressHydrationWarning>
    <html
      lang="vi"
      // className="dark"
      // style={{ colorScheme: "dark" }}
      suppressHydrationWarning
    >
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
      <StoreProvider>
        <AuthProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            {children}
            <ToasterProvider />
          </ThemeProvider>
        </AuthProvider>
      </StoreProvider>
      </body>
    </html>
  );
}
