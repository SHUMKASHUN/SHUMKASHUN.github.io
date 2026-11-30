import { Box, Button, ButtonGroup, Flex, HStack, Image, Link, Stack, Text } from '@chakra-ui/react'
import { Fragment, useMemo, useState } from 'react'
import { FaCode, FaFileAlt } from 'react-icons/fa'
import { SiGooglescholar } from 'react-icons/si'
import { useLocalizedData } from '@/hooks/useLocalizedData'
import type { Publication } from '@/types'

const OWNER = 'KaShun Shum'
const SCHOLAR_STATS = { citations: '4.4k', hIndex: 12 } // Google Scholar, Nov 2026

const statusRank = (p: Publication) => (p.status === 'preprint' ? 1 : 0)
const sortPubs = (a: Publication, b: Publication) =>
  b.year - a.year || statusRank(a) - statusRank(b) || (b.citations ?? 0) - (a.citations ?? 0)
/** Newest first by date ("YYYY-MM"), falling back to year */
const byDate = (a: Publication, b: Publication) =>
  (b.date ?? String(b.year)).localeCompare(a.date ?? String(a.year)) || sortPubs(a, b)

const Owner = () => (
  <Box as="span" fontWeight="semibold" color="var(--heading-color)" textDecoration="underline" textUnderlineOffset="2px">{OWNER}</Box>
)

const Authors = ({ pub }: { pub: Publication }) => {
  if (pub.authorsNote) {
    const parts = pub.authorsNote.split(OWNER)
    return <>{parts.map((s, i) => <Fragment key={i}>{i > 0 && <Owner />}{s}</Fragment>)}</>
  }
  return (
    <>
      {/* names listed in coFirstAuthors get a superscript * (equal contribution) */}
      {pub.authors.map((a, i) => (
        <Fragment key={a + i}>
          {i > 0 && ', '}
          {a === OWNER ? <Owner /> : a}
          {pub.coFirstAuthors?.includes(a) && <sup title="Equal contribution">*</sup>}
        </Fragment>
      ))}
    </>
  )
}

const PubRow = ({ pub }: { pub: Publication }) => (
  <Flex as="li" gap={5} py={4} borderBottom="1px solid var(--border-color)" align="flex-start">
    <Box
      display={['none', 'none', 'block']}
      flexShrink={0}
      w="168px"
      h="104px"
      borderRadius="md"
      border="1px solid var(--border-color)"
      bg="white"
      overflow="hidden"
    >
      {pub.featuredImage ? (
        <Image src={pub.featuredImage} alt="" w="full" h="full" objectFit="contain" loading="lazy" />
      ) : (
        <Flex h="full" align="center" justify="center" bg="var(--header-bg)">
          <Text fontSize="xs" fontWeight="bold" letterSpacing="0.08em" color="var(--muted-blue)">{pub.venue.toUpperCase()}</Text>
        </Flex>
      )}
    </Box>
    <Box flex="1" minW={0}>
      <HStack spacing={2} mb={1} flexWrap="wrap">
        <Text fontSize="xs" fontWeight="bold" letterSpacing="0.01em" color="var(--accent-color)">
          {pub.venue}
        </Text>
        {pub.status === 'accepted' && <Text fontSize="2xs" color="var(--secondary-text)">to appear</Text>}
        {pub.specialBadges?.map((b) => (
          <Box key={b} px={1.5} py="1px" borderRadius="sm" fontSize="2xs" fontWeight="bold" bg="var(--accent-light)" color="var(--accent-color)">
            {b}
          </Box>
        ))}
      </HStack>
      <Text fontSize="md" fontWeight="semibold" lineHeight="1.4" color="var(--heading-color)">
        {pub.links.paper ? (
          <Link href={pub.links.paper} isExternal _hover={{ color: 'var(--accent-color)' }}>{pub.title}</Link>
        ) : pub.title}
      </Text>
      <Text fontSize="0.8125rem" color="var(--secondary-text)" lineHeight="1.5" mt={1} noOfLines={2}>
        <Authors pub={pub} />
      </Text>
      {pub.coFirstLabel && (
        <Text fontSize="2xs" color="var(--secondary-text)" mt={0.5}>* {pub.coFirstLabel}</Text>
      )}
      <HStack spacing={4} mt={1.5}>
        {pub.links.paper && (
          <Link href={pub.links.paper} isExternal fontSize="xs" color="var(--accent-color)" display="inline-flex" alignItems="center" gap={1}>
            <FaFileAlt size={10} /> Paper
          </Link>
        )}
        {pub.links.code && (
          <Link href={pub.links.code} isExternal fontSize="xs" color="var(--accent-color)" display="inline-flex" alignItems="center" gap={1}>
            <FaCode size={11} /> Code
          </Link>
        )}
        {pub.citations ? (
          <Text fontSize="xs" color="var(--secondary-text)">{pub.citations.toLocaleString()} citations</Text>
        ) : null}
      </HStack>
    </Box>
  </Flex>
)

const SelectedPublications = () => {
  const { publications, siteOwner } = useLocalizedData()
  const [view, setView] = useState<'selected' | 'all'>('selected')
  const selected = useMemo(() => publications.filter((p) => p.selected).sort(byDate), [publications])
  const all = useMemo(() => [...publications].sort(byDate), [publications])
  const items = view === 'selected' ? selected : all

  return (
    <Box>
      <Flex justify="space-between" align="center" mb={1} gap={3} wrap="wrap">
        <ButtonGroup size="xs" isAttached variant="outline">
          {(['selected', 'all'] as const).map((v) => (
            <Button
              key={v}
              onClick={() => setView(v)}
              bg={view === v ? 'var(--accent-light)' : 'transparent'}
              color={view === v ? 'var(--accent-color)' : 'var(--secondary-text)'}
              borderColor="var(--border-color)"
              fontWeight="semibold"
            >
              {v === 'selected' ? `Selected (${selected.length})` : `All (${all.length})`}
            </Button>
          ))}
        </ButtonGroup>
        <Link
          href={siteOwner.social.googleScholar}
          isExternal
          fontSize="xs"
          color="var(--secondary-text)"
          display="inline-flex"
          alignItems="center"
          gap={1.5}
          _hover={{ color: 'var(--accent-color)' }}
        >
          <SiGooglescholar size={12} />
          {SCHOLAR_STATS.citations} citations · h-index {SCHOLAR_STATS.hIndex}
        </Link>
      </Flex>
      <Stack as="ul" listStyleType="none" spacing={0}>
        {items.map((p) => <PubRow key={p.id} pub={p} />)}
      </Stack>
      {items.some((p) => p.coFirstAuthors?.length && !p.coFirstLabel) && (
        <Text fontSize="xs" color="var(--secondary-text)" mt={2}>* Equal contribution</Text>
      )}
      {view === 'selected' && (
        <Button variant="link" size="sm" mt={3} color="var(--accent-color)" fontWeight="semibold" onClick={() => setView('all')}>
          Show all {all.length} publications
        </Button>
      )}
    </Box>
  )
}

export default SelectedPublications
