import { Box, Flex, HStack, Link, Stack, Text, useBreakpointValue } from '@chakra-ui/react'
import { AnimatePresence, motion } from 'framer-motion'
import { Fragment, useEffect, useMemo, useState, type ReactNode } from 'react'
import { FaCode, FaFileAlt } from 'react-icons/fa'
import timeline from '@content/research-timeline.json'
import { useLocalizedData } from '@/hooks/useLocalizedData'
import type { Publication } from '@/types'

interface Work { name: string; venue: string; note?: string; pub?: string }
interface Phase { period: string; title: string; summary: string; note?: string; works: Work[] }
interface Era { label: string; sub: string; from: number; to: number; tone: 'academia' | 'industry' }

const phases = timeline.phases as Phase[]
const eras = timeline.eras as Era[]
const n = phases.length

const MotionBox = motion(Box)

const toneOf = (i: number) => eras.find((e) => i >= e.from && i <= e.to)?.tone ?? 'academia'
const toneColor = (tone: string) => `var(--timeline-${tone})`
/** Horizontal centre of column i, as a percentage of the track width */
const colCenter = (i: number) => `${((i + 0.5) / n) * 100}%`

/** Render **bold** and *italic* spans from plain JSON text */
const richText = (text: string): ReactNode =>
  text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).map((part, i) =>
    part.startsWith('**') ? (
      <Box as="strong" key={i} fontWeight="semibold" color="var(--heading-color)">{part.slice(2, -2)}</Box>
    ) : part.startsWith('*') && part.length > 2 ? (
      <Box as="em" key={i} fontStyle="italic" color="var(--heading-color)">{part.slice(1, -1)}</Box>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  )

const WorkLine = ({ work }: { work: Work }) => (
  <Text fontSize="0.8125rem" lineHeight="1.45" color="var(--secondary-text)">
    <Box as="span" fontWeight="semibold" color="var(--heading-color)">{work.name}</Box>
    {' · '}{work.venue}
    {work.note && <Box as="span" display="block">{work.note}</Box>}
  </Text>
)

/** The card that appears on hover/focus with the full list of works */
const DetailCard = ({ phase, pubs, align }: { phase: Phase; pubs: Record<string, Publication>; align: 'left' | 'center' | 'right' }) => (
  <MotionBox
    position="absolute"
    top="100%"
    zIndex={20}
    pt={3}
    w="320px"
    left={align === 'left' ? 0 : align === 'center' ? '50%' : 'auto'}
    right={align === 'right' ? 0 : 'auto'}
    initial={{ opacity: 0, y: -6, x: align === 'center' ? '-50%' : 0 }}
    animate={{ opacity: 1, y: 0, x: align === 'center' ? '-50%' : 0 }}
    exit={{ opacity: 0, y: -6, x: align === 'center' ? '-50%' : 0 }}
    transition={{ duration: 0.18, ease: 'easeOut' }}
  >
    <Box
      bg="var(--card-bg)"
      border="1px solid var(--border-color)"
      borderRadius="lg"
      boxShadow="0 12px 32px -12px rgba(15, 30, 50, 0.28)"
      p={4}
      textAlign="left"
    >
      <Text fontSize="sm" lineHeight="1.5" color="var(--text-color)" mb={3}>{phase.summary}</Text>
      <Stack spacing={2.5}>
        {phase.works.map((w) => {
          const pub = w.pub ? pubs[w.pub] : undefined
          return (
            <Box key={w.name} borderTop="1px solid var(--border-color)" pt={2.5}>
              <HStack spacing={2} mb={0.5}>
                <Text fontSize="2xs" fontWeight="bold" letterSpacing="0.01em" color="var(--accent-color)">
                  {w.venue}
                </Text>
                {pub?.citations ? (
                  <Text fontSize="2xs" color="var(--secondary-text)">{pub.citations.toLocaleString()} cites</Text>
                ) : null}
              </HStack>
              <Text fontSize="0.8125rem" fontWeight="semibold" lineHeight="1.4" color="var(--heading-color)">
                {pub?.title ?? w.name}
              </Text>
              {pub && (pub.links.paper || pub.links.code) && (
                <HStack spacing={3} mt={1}>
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
                </HStack>
              )}
            </Box>
          )
        })}
      </Stack>
    </Box>
  </MotionBox>
)

const Node = ({ i, active }: { i: number; active: boolean }) => {
  // stagger only the entrance; hover reactions should be instant
  const [entering, setEntering] = useState(true)
  useEffect(() => { const t = setTimeout(() => setEntering(false), 1200); return () => clearTimeout(t) }, [])
  return (
  <MotionBox
    boxSize="22px"
    borderRadius="full"
    border="4px solid"
    borderColor={toneColor(toneOf(i))}
    bg={active ? toneColor(toneOf(i)) : 'var(--bg-color)'}
    initial={{ scale: 0 }}
    animate={{ scale: active ? 1.3 : 1 }}
    transition={{ type: 'spring', stiffness: 400, damping: 22, delay: entering ? 0.15 + i * 0.06 : 0 }}
    boxShadow={active ? `0 0 0 6px var(--accent-light)` : 'none'}
  />
  )
}

/** Desktop: horizontal timeline with era brackets and hover cards */
const HorizontalTimeline = ({ pubs }: { pubs: Record<string, Publication> }) => {
  const [active, setActive] = useState<number | null>(null)

  return (
    <Box position="relative" w="full" pt={2}>
      {/* Era labels + brackets */}
      <Box position="relative" h="92px">
        {eras.map((era) => {
          const left = colCenter(era.from)
          const width = `${((era.to - era.from) / n) * 100}%`
          return (
            <Box key={era.label} position="absolute" left={left} w={width} top={0} h="full">
              <Box textAlign="center">
                <Text fontSize="lg" fontWeight="bold" letterSpacing="0.14em" textTransform="uppercase" color={toneColor(era.tone)} lineHeight="1.2">
                  {era.label}
                </Text>
                <Text fontSize="xs" fontWeight="semibold" color="var(--secondary-text)">{era.sub}</Text>
              </Box>
              <MotionBox
                position="absolute"
                left={0}
                right={0}
                bottom="6px"
                h="26px"
                border="2px solid"
                borderBottom="none"
                borderColor={toneColor(era.tone)}
                borderTopRadius="12px"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.5 }}
              />
            </Box>
          )
        })}
      </Box>

      {/* Track line */}
      <Box position="relative" h="22px">
        <MotionBox
          position="absolute"
          top="50%"
          left={`calc(${colCenter(0)} - 28px)`}
          right={`calc(${(0.5 / n) * 100}% - 28px)`}
          h="4px"
          mt="-2px"
          borderRadius="full"
          bgGradient={`linear(to-r, var(--timeline-academia) 0%, var(--timeline-academia) ${(eras[0].to + 0.5) / n * 100}%, var(--timeline-industry) 100%)`}
          style={{ transformOrigin: 'left' }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </Box>

      {/* Columns: node (overlaid on the track) + text */}
      <Flex mt="-22px" onMouseLeave={() => setActive(null)}>
        {phases.map((phase, i) => {
          const isActive = active === i
          const dimmed = active !== null && !isActive
          const align = i === 0 ? 'left' : i === n - 1 ? 'right' : 'center'
          return (
            <Box
              key={phase.title}
              position="relative"
              flex="1"
              minW={0}
              px={1.5}
              textAlign="center"
              cursor="default"
              tabIndex={0}
              outline="none"
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              aria-label={`${phase.period} ${phase.title}`}
              transition="opacity 0.2s"
              opacity={dimmed ? 0.4 : 1}
            >
              <Flex justify="center"><Node i={i} active={isActive} /></Flex>
              <Text mt={2.5} fontSize="md" fontWeight="bold" color={toneColor(toneOf(i))} lineHeight="1.3">
                {phase.period}
              </Text>
              <Text fontSize="lg" fontWeight="bold" lineHeight="1.25" color="var(--heading-color)" mb={1.5}>
                {phase.title}
              </Text>
              <Stack spacing={0.5}>
                {phase.note && (
                  <Text fontSize="0.8125rem" lineHeight="1.45" color="var(--secondary-text)">{phase.note}</Text>
                )}
                {phase.works.map((w) => <WorkLine key={w.name} work={w} />)}
              </Stack>
              <AnimatePresence>
                {isActive && <DetailCard phase={phase} pubs={pubs} align={align} />}
              </AnimatePresence>
            </Box>
          )
        })}
      </Flex>
    </Box>
  )
}

/** Narrow screens: vertical timeline, everything visible (no hover) */
const VerticalTimeline = ({ pubs }: { pubs: Record<string, Publication> }) => (
  <Stack spacing={0} w="full">
    {phases.map((phase, i) => {
      const era = eras.find((e) => e.from === i)
      return (
        <Box key={phase.title}>
          {era && (
            <Text fontSize="sm" fontWeight="bold" letterSpacing="0.14em" textTransform="uppercase" color={toneColor(era.tone)} mt={i ? 4 : 0} mb={2}>
              {era.label} <Box as="span" fontSize="xs" letterSpacing="normal" textTransform="none" color="var(--secondary-text)">· {era.sub}</Box>
            </Text>
          )}
          <Flex gap={3}>
            <Flex direction="column" align="center" flexShrink={0}>
              <Box boxSize="14px" mt="4px" borderRadius="full" border="3px solid" borderColor={toneColor(toneOf(i))} bg="var(--bg-color)" />
              {i < n - 1 && <Box flex="1" w="2px" bg={toneColor(toneOf(i))} opacity={0.5} />}
            </Flex>
            <Box pb={4} minW={0}>
              <Text fontSize="xs" fontWeight="bold" color={toneColor(toneOf(i))}>{phase.period}</Text>
              <Text fontSize="md" fontWeight="bold" color="var(--heading-color)" lineHeight="1.3">{phase.title}</Text>
              <Text fontSize="sm" color="var(--text-color)" mt={1} mb={1.5}>{phase.summary}</Text>
              <Stack spacing={0.5}>
                {phase.works.map((w) => {
                  const url = w.pub ? pubs[w.pub]?.links.paper : undefined
                  return url ? (
                    <Link key={w.name} href={url} isExternal _hover={{ textDecoration: 'none' }}><WorkLine work={w} /></Link>
                  ) : <WorkLine key={w.name} work={w} />
                })}
              </Stack>
            </Box>
          </Flex>
        </Box>
      )
    })}
  </Stack>
)

const ResearchTimeline = () => {
  const { publications } = useLocalizedData()
  const pubs = useMemo(() => Object.fromEntries(publications.map((p) => [p.id, p])), [publications])
  const horizontal = useBreakpointValue({ base: false, lg: true }, { ssr: false })

  return (
    <Stack spacing={5} w="full">
      {horizontal ? <HorizontalTimeline pubs={pubs} /> : <VerticalTimeline pubs={pubs} />}
      <Stack spacing={3} maxW="860px" mx={horizontal ? 'auto' : 0} pt={horizontal ? 2 : 0}>
        {(timeline.focus as string[]).map((para) => (
          <Text key={para.slice(0, 24)} fontSize="md" lineHeight="1.7" color="var(--text-color)">{richText(para)}</Text>
        ))}
        <Text fontSize="sm" lineHeight="1.7" color="var(--secondary-text)">
          <Box as="span" fontWeight="semibold" color="var(--muted-blue)">Beyond research · </Box>
          {timeline.hobbies}
        </Text>
      </Stack>
    </Stack>
  )
}

export default ResearchTimeline
