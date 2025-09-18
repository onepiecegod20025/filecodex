import './globals.css'
import { ThemeProvider } from "next-themes"
import { Toaster } from "@/components/ui/sonner"

export const metadata = {
  title: 'PointVault - Premium Social Media Points Platform',
  description: 'Buy social media points to boost your engagement. Premium packages starting from 1000 points for 18 BDT.',
  keywords: 'social media points, engagement, likes, followers, instagram, facebook, twitter',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}