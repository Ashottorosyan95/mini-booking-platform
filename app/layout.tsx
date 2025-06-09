import './globals.css'
import { Inter } from 'next/font/google'
import { createClient } from '@/utils/supabase/server'
import Navigation from './components/Navigation'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Booking Demo',
  description: 'A simple booking demo app',
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  // const username = user?.user_metadata?.username || user?.email?.split('@')[0] || ''

  return (
    <html lang="en">
      <body className={inter.className}>
        <Navigation />
        {children}
      </body>
    </html>
  )
}
