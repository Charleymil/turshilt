import { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { greetingConfig } from './config/greetingConfig'
import { GreetingPage } from './pages/GreetingPage'
import { SharePage } from './pages/SharePage'

function DocumentMeta() {
  const location = useLocation()

  useEffect(() => {
    const isShare = location.pathname.startsWith('/share')
    document.title = isShare ? greetingConfig.share.pageTitle : greetingConfig.meta.title
  }, [location.pathname])

  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <DocumentMeta />
      <Routes>
        <Route path="/" element={<GreetingPage />} />
        <Route path="/share" element={<SharePage />} />
        <Route path="*" element={<GreetingPage />} />
      </Routes>
    </BrowserRouter>
  )
}
