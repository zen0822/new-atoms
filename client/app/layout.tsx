import type { ReactNode } from 'react'

import './globals.css'

export const metadata = {
  title: 'new-atoms',
  description: 'Atoms Demo scaffold',
}

const RootLayout = ({ children }: { children: ReactNode }) => (
  <html lang="zh-CN">
    <body className="m-0">{children}</body>
  </html>
)

export default RootLayout
