import {
  Box, Container, Flex, Grid, Heading, HStack, Icon, IconButton, Image, Modal, ModalBody,
  ModalContent, ModalOverlay, Text, useDisclosure,
} from '@chakra-ui/react'
import { motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { FaChevronLeft, FaChevronRight, FaPaw, FaTimes } from 'react-icons/fa'
import life from '@content/life.json'
import { withBase } from '@/utils/asset'

interface LifePhoto { src: string; caption: string; pos?: string; extra?: LifePhoto[] }
interface LifeChapter {
  id: string
  title: string
  subtitle?: string
  description?: string
  layout: 'mosaic' | 'circles' | 'strip' | 'polaroid'
  photos: LifePhoto[]
}

const chapters = life.chapters as LifeChapter[]
const MotionBox = motion(Box)
type Open = (src: string) => void

const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, delay, ease: 'easeOut' },
})

/** Photo tile: fills its cell, zooms on hover, caption fades in */
const Tile = ({ photo, onOpen, delay = 0, more, radius = 'xl', caption = true, cornerMore }: {
  photo: LifePhoto; onOpen: () => void; delay?: number; more?: number; radius?: string; caption?: boolean; cornerMore?: number
}) => (
  <MotionBox
    {...reveal(delay)}
    as="button"
    onClick={onOpen}
    aria-label={more ? `${photo.caption}, and ${more} more photos` : photo.caption}
    position="relative"
    overflow="hidden"
    borderRadius={radius}
    bg="var(--hover-color)"
    w="full"
    h="full"
    role="group"
    cursor="zoom-in"
  >
    <Image
      src={withBase(photo.src)}
      alt={photo.caption}
      loading="lazy"
      w="full"
      h="full"
      objectFit="cover"
      objectPosition={photo.pos ?? 'center'}
      transition="transform 0.6s cubic-bezier(.2,.7,.2,1)"
      _groupHover={{ transform: 'scale(1.06)' }}
    />
    {!!cornerMore && (
      <Box position="absolute" top={2} right={2} px={2} py="1px" borderRadius="full" bg="blackAlpha.600" color="white" fontSize="xs" fontWeight="semibold">
        +{cornerMore}
      </Box>
    )}
    {more ? (
      <Flex position="absolute" inset={0} bg="blackAlpha.500" color="white" align="center" justify="center" fontSize={['lg', 'xl']} fontWeight="semibold" transition="background 0.3s" _groupHover={{ bg: 'blackAlpha.600' }}>
        +{more}
      </Flex>
    ) : caption && radius !== 'full' && (
      <Box
        className="cap"
        position="absolute"
        insetX={0}
        bottom={0}
        px={2.5}
        pt={6}
        pb={2}
        bgGradient="linear(to-t, blackAlpha.700, transparent)"
        color="white"
        fontSize="xs"
        fontWeight="medium"
        textAlign="left"
        opacity={0}
        transition="opacity 0.3s ease"
        _groupHover={{ opacity: 1 }}
      >
        {photo.caption}
      </Box>
    )}
  </MotionBox>
)

/** One hero + tiles. 4+ photos: three tiles, the last hides the rest behind "+N". 3 photos: two stacked tiles */
const Mosaic = ({ photos, open }: { photos: LifePhoto[]; open: Open }) => {
  const trio = photos.length === 3
  const [hero, a, b, c] = photos
  const more = photos.length - 4
  return (
    <Grid
      templateColumns={trio ? '2fr 1fr' : '2fr 1fr 1fr'}
      templateRows={{ base: 'repeat(2, 84px)', md: 'repeat(2, 150px)' }}
      templateAreas={trio ? `"hero a" "hero b"` : `"hero a b" "hero c c"`}
      gap={2}
    >
      <Box gridArea="hero"><Tile photo={hero} onOpen={() => open(hero.src)} /></Box>
      <Box gridArea="a"><Tile photo={a} onOpen={() => open(a.src)} delay={0.05} /></Box>
      <Box gridArea="b"><Tile photo={b} onOpen={() => open(b.src)} delay={0.1} /></Box>
      {c && (
        <Box gridArea="c">
          <Tile photo={c} onOpen={() => open(more > 0 ? photos[4].src : c.src)} delay={0.15} more={more > 0 ? more : undefined} />
        </Box>
      )}
    </Grid>
  )
}

/** Row of round "cup-top" crops */
const Circles = ({ photos, open }: { photos: LifePhoto[]; open: Open }) => (
  <Grid templateColumns={`repeat(${Math.max(photos.length, 4)}, minmax(0, 1fr))`} gap={[2, 5]} maxW="680px">
    {photos.map((p, i) => (
      <Box key={p.src} textAlign="center">
        <Box aspectRatio={1}>
          <Tile photo={p} onOpen={() => open(p.src)} delay={i * 0.06} radius="full" />
        </Box>
        <Text mt={1.5} fontSize="xs" color="var(--secondary-text)" noOfLines={1}>{p.caption}</Text>
      </Box>
    ))}
  </Grid>
)

/** Horizontally scrolling small cards */
const Strip = ({ photos, open }: { photos: LifePhoto[]; open: Open }) => (
  <Flex gap={2} overflowX="auto" pb={2} sx={{ scrollSnapType: 'x mandatory', scrollbarWidth: 'thin' }}>
    {photos.map((p, i) => (
      <Box key={p.src} flex={{ base: '0 0 47%', md: '0 0 calc((100% - 16px) / 3)' }} sx={{ scrollSnapAlign: 'start' }}>
        <Box h={['110px', '130px']}>
          <Tile photo={p} onOpen={() => open(p.src)} delay={i * 0.06} caption={false} cornerMore={p.extra?.length} />
        </Box>
        <Text mt={1.5} fontSize="xs" color="var(--secondary-text)" noOfLines={1}>{p.caption}</Text>
      </Box>
    ))}
  </Flex>
)

/** Tilted instant-photo frames; an empty src shows a placeholder */
const Polaroids = ({ photos, open }: { photos: LifePhoto[]; open: Open }) => {
  const tilt = [-3, 2.5, -1.5]
  return (
    <Flex gap={3} pt={1}>
      {photos.slice(0, 2).map((p, i) => (
        <MotionBox
          key={p.caption}
          {...reveal(i * 0.08)}
          as={p.src ? 'button' : 'div'}
          onClick={p.src ? () => open(p.src) : undefined}
          bg="var(--card-bg, white)"
          border="1px solid var(--border-color)"
          borderRadius="sm"
          p={1.5}
          flex="1"
          maxW="165px"
          boxShadow="0 4px 14px rgba(0,0,0,0.07)"
          style={{ rotate: `${tilt[i % tilt.length]}deg` }}
          whileHover={{ rotate: 0, scale: 1.04 }}
        >
          <Flex aspectRatio={1} bg="var(--hover-color)" overflow="hidden" align="center" justify="center">
            {p.src ? (
              <Image src={withBase(p.src)} alt={p.caption} w="full" h="full" objectFit="cover" loading="lazy" />
            ) : (
              <Icon as={FaPaw} boxSize={6} color="var(--border-color)" />
            )}
          </Flex>
          <Text py={1.5} textAlign="center" fontSize="xs" fontStyle="italic" color="var(--secondary-text)" noOfLines={1}>
            {p.caption}
          </Text>
        </MotionBox>
      ))}
    </Flex>
  )
}

const ChapterHeader = ({ c, n }: { c: LifeChapter; n: number }) => (
  <Box mb={2.5}>
    <Flex align="baseline" gap={2.5} wrap="wrap">
      <Text fontFamily="mono" fontSize="xs" color="var(--muted-blue)">{String(n).padStart(2, '0')}</Text>
      <Heading as="h2" fontSize="md" fontWeight="semibold">{c.title}</Heading>
      {c.subtitle && <Text fontSize="xs" color="var(--secondary-text)">{c.subtitle}</Text>}
    </Flex>
    {c.description && (
      <Text mt={1} fontSize="sm" color="var(--secondary-text)" lineHeight="1.55" maxW="640px">{c.description}</Text>
    )}
  </Box>
)

const Chapter = ({ c, n, open }: { c: LifeChapter; n: number; open: Open }) => (
  <Box as="section" id={`life-${c.id}`} minW={0}>
    <ChapterHeader c={c} n={n} />
    {c.layout === 'mosaic' && <Mosaic photos={c.photos} open={open} />}
    {c.layout === 'circles' && <Circles photos={c.photos} open={open} />}
    {c.layout === 'strip' && <Strip photos={c.photos} open={open} />}
    {c.layout === 'polaroid' && <Polaroids photos={c.photos} open={open} />}
  </Box>
)

const Life = () => {
  const { isOpen, onOpen, onClose } = useDisclosure()
  // Lightbox order: each photo followed by its hidden extras
  const gallery = useMemo(() => chapters.flatMap((c) => c.photos.filter((p) => p.src).flatMap((p) => [p, ...(p.extra ?? [])])), [])
  const [index, setIndex] = useState(0)

  const open = (src: string) => {
    setIndex(gallery.findIndex((p) => p.src === src))
    onOpen()
  }
  const step = useCallback((d: number) => setIndex((i) => (i + d + gallery.length) % gallery.length), [gallery.length])

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, step])

  const jump = (id: string) => {
    const el = document.getElementById(`life-${id}`)
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' })
  }

  // Full-width chapters first; small ones (polaroid / strip) share a row
  const wide = chapters.filter((c) => c.layout === 'mosaic' || c.layout === 'circles')
  const small = chapters.filter((c) => c.layout === 'polaroid' || c.layout === 'strip')
  const num = (c: LifeChapter) => chapters.indexOf(c) + 1
  const current = gallery[index]

  return (
    <Container maxW="1040px" px={[2, 4, 8]} py={[5, 8]}>
      <MotionBox {...reveal()} mb={[5, 6]}>
        <Heading as="h1" fontSize={['xl', '2xl']} fontWeight="bold" letterSpacing="-0.02em">
          <Text as="span" color="var(--muted-blue)" fontFamily="mono" fontSize="0.7em" mr={2} aria-hidden="true">$</Text>
          {life.heading}
        </Heading>
        <HStack mt={3} spacing={2} flexWrap="wrap" rowGap={2}>
          {chapters.map((c) => (
            <Box
              key={c.id}
              as="button"
              onClick={() => jump(c.id)}
              px={2.5}
              py={0.5}
              borderRadius="full"
              fontSize="xs"
              border="1px solid var(--border-color)"
              color="var(--secondary-text)"
              transition="all 0.2s"
              _hover={{ color: 'var(--accent-color)', borderColor: 'var(--accent-color)' }}
            >
              {c.title}
            </Box>
          ))}
        </HStack>
      </MotionBox>

      <Flex direction="column" gap={[7, 8]}>
        {wide.map((c) => <Chapter key={c.id} c={c} n={num(c)} open={open} />)}
        <Grid templateColumns={{ base: '1fr', md: 'minmax(0, 1fr) minmax(0, 1.5fr)' }} gap={[7, 8]}>
          {small.map((c) => <Chapter key={c.id} c={c} n={num(c)} open={open} />)}
        </Grid>
      </Flex>

      <Modal isOpen={isOpen} onClose={onClose} size="full" motionPreset="scale">
        <ModalOverlay bg="blackAlpha.900" />
        <ModalContent bg="transparent" boxShadow="none" m={0}>
          <ModalBody display="flex" flexDirection="column" alignItems="center" justifyContent="center" minH="100vh" onClick={onClose} px={[2, 16]}>
            {current && (
              <MotionBox key={current.src} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.25 }} textAlign="center">
                <Image
                  src={withBase(current.src)}
                  alt={current.caption}
                  maxH="82vh"
                  maxW="100%"
                  mx="auto"
                  borderRadius="md"
                  onClick={(e) => e.stopPropagation()}
                />
                <Text mt={3} color="whiteAlpha.900" fontSize="sm">
                  {current.caption}
                  <Text as="span" color="whiteAlpha.600" ml={3} fontFamily="mono" fontSize="xs">{index + 1} / {gallery.length}</Text>
                </Text>
              </MotionBox>
            )}
            <IconButton aria-label="Close" icon={<FaTimes />} position="fixed" top={4} right={4} variant="ghost" color="white" _hover={{ bg: 'whiteAlpha.200' }} onClick={onClose} />
            <IconButton aria-label="Previous photo" icon={<FaChevronLeft />} position="fixed" left={[1, 4]} top="50%" variant="ghost" color="white" _hover={{ bg: 'whiteAlpha.200' }} onClick={(e) => { e.stopPropagation(); step(-1) }} />
            <IconButton aria-label="Next photo" icon={<FaChevronRight />} position="fixed" right={[1, 4]} top="50%" variant="ghost" color="white" _hover={{ bg: 'whiteAlpha.200' }} onClick={(e) => { e.stopPropagation(); step(1) }} />
          </ModalBody>
        </ModalContent>
      </Modal>
    </Container>
  )
}

export default Life
