import { extendTheme } from '@chakra-ui/react'

const systemSans = '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif'

const theme = extendTheme({
  config: {
    initialColorMode: 'light',
    useSystemColorMode: false,
  },
  fonts: {
    body: systemSans,
    heading: systemSans,
    mono: '"SF Mono", Consolas, "Liberation Mono", Menlo, monospace',
  },
  sizes: {
    page: '88rem',
  },
  styles: {
    global: {
      body: {
        bg: 'var(--bg-color)',
        color: 'var(--text-color)',
        fontSize: '14px',
        lineHeight: 1.6,
      },
    },
  },
  components: {
    Button: {
      baseStyle: {
        fontWeight: 'normal',
        borderRadius: '4px',
      },
      variants: {
        solid: {
          bg: 'var(--accent-color)',
          color: 'white',
          _hover: {
            bg: 'var(--accent-color)',
            opacity: 0.9,
          },
        },
        outline: {
          border: '1px solid',
          borderColor: 'var(--border-color)',
          color: 'var(--text-color)',
          _hover: {
            bg: 'var(--hover-color)',
          },
        },
      },
    },
    Link: {
      baseStyle: {
        color: 'var(--accent-color)',
        _hover: {
          textDecoration: 'none',
          opacity: 0.9,
        },
      },
    },
    Heading: {
      baseStyle: {
        fontWeight: '600',
        color: 'var(--heading-color)',
      },
    },
    Card: {
      baseStyle: {
        container: {
          bg: 'var(--card-bg)',
          border: '1px solid',
          borderColor: 'var(--border-color)',
          borderRadius: '4px',
          transition: 'transform 0.2s, box-shadow 0.2s',
          _hover: {
            transform: 'translateY(-3px)',
            boxShadow: '0 5px 15px rgba(0,0,0,0.05)',
          },
        },
      },
    },
  },
})

export default theme 
