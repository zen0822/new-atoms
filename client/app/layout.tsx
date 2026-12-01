import type { ReactNode } from 'react'

export const metadata = {
  title: 'new-atoms',
  description: 'Atoms Demo scaffold',
}

const RootLayout = ({ children }: { children: ReactNode }) => (
  <html lang="zh-CN">
    <body style={{ margin: 0 }}>{children}</body>
  </html>
)

export default RootLayout
