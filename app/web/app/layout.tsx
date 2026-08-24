// @ts-ignore
import "./globals.css";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
// import { StripeProvider } from "@stripe/react-stripe-js"
import { ThemeProvider } from "@/components/provider/theme";
import { StoreProvider }  from "@/components/provider/store";
import { ToasterProvider } from "@/components/provider/toaster";
import { AuthProvider } from "@/components/provider/auth";
import { RealtimeProvider } from "@/components/provider/realtime";
import { appGlobal } from "@/lib/constants";
import { TooltipProvider } from "@/components/ui/tooltip";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: appGlobal.name,
    template: `%s | ${appGlobal.name}`,
  },
  description: appGlobal.description,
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
          <RealtimeProvider>
            <ThemeProvider>
              <TooltipProvider>
                {children}
              </TooltipProvider>
              <ToasterProvider />
            </ThemeProvider>
          </RealtimeProvider>
        </AuthProvider>
      </StoreProvider>
      </body>
    </html>
  );
}
