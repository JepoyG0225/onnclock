import type { Metadata } from "next"
import { Montserrat } from "next/font/google"
import "./globals.css"
import { Toaster } from "@/components/ui/sonner"
import { GlobalAuthProvider } from '@/components/GlobalAuthProvider'
import { globalPath } from '@/lib/global/paths'

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
})

export const metadata: Metadata = {
  title: "OnClock Global",
  description: "OnClock Global HR workspace for international teams.",

  applicationName: "OnClock Global Portal",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Onclock",
  },
  icons: {
    apple: globalPath("/icons/apple-touch-icon.png"),
    icon: [
      { url: globalPath("/icons/icon-192.png"), sizes: "192x192", type: "image/png" },
      { url: globalPath("/icons/icon-512.png"), sizes: "512x512", type: "image/png" },
    ],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${montserrat.variable} font-sans antialiased`}>
        <GlobalAuthProvider>{children}</GlobalAuthProvider>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  )
}
