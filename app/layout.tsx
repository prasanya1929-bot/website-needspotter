import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Demand Management System',
  description: 'Citizen-Authority-Vendor demand management platform',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}




