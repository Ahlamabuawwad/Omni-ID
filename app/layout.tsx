import type React from "react"
import type { Metadata } from "next"
import { ThemeProvider } from "@/components/theme-provider"
import { LanguageProvider } from "@/components/language-provider"
import { AuthProvider } from "@/components/auth-provider"
import { Toaster } from "@/components/ui/toaster"
import "./globals.css"

export const metadata: Metadata = {
  title: "Omni ID - Digital Identity on Pi Network",
  description:
    "Omni ID v2.0 — A decentralized smart platform for managing digital identities for people, devices and robots, with secure integrated payments within the Pi Network.",
  generator: "v0.app",
  keywords: ["Pi Network", "Digital Identity", "Blockchain", "Cryptocurrency", "Decentralized", "Web3"],
  authors: [{ name: "Omni ID Team" }],
  openGraph: {
    title: "Omni ID - Digital Identity on Pi Network",
    description: "Decentralized digital identity management for people, devices and robots",
    type: "website",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <title>Omni ID - Digital Identity on Pi Network</title>
      </head>
      <body>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <LanguageProvider defaultLanguage="ar">
            <AuthProvider>
              {children}
              <Toaster />
            </AuthProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
