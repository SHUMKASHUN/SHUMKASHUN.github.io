import { ChakraProvider } from '@chakra-ui/react'
import { useEffect, useState } from 'react'
import theme from './theme'
import Layout from './components/Layout'
import Home from './components/Home'
import Life from './components/Life'
import './styles/globals.css'
import './i18n'

export type Page = 'home' | 'life'
// Hash routing (#/life) so GitHub Pages never 404s on refresh
const pageFromHash = (): Page => (window.location.hash.startsWith('#/life') ? 'life' : 'home')

function App() {
  const [page, setPage] = useState<Page>(pageFromHash)

  useEffect(() => {
    const onHash = () => {
      const next = pageFromHash()
      setPage(next)
      window.scrollTo(0, 0)
      const id = window.location.hash.slice(2)
      if (next === 'home' && id) {
        // Wait for Home to mount, then jump below the sticky nav
        setTimeout(() => {
          const el = document.getElementById(id)
          const nav = document.querySelector('nav')
          if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - (nav?.offsetHeight ?? 0) - 12 })
        }, 350)
      }
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  return (
    <ChakraProvider theme={theme}>
      <Layout page={page}>
        {page === 'life' ? <Life /> : <Home />}
      </Layout>
    </ChakraProvider>
  )
}

export default App
