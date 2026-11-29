import { Box, Button, Flex, HStack, Link, Stack, Text } from '@chakra-ui/react'
import { useState } from 'react'
import DynamicIcon from '../DynamicIcon'
import type { NewsItem, NewsLink } from '@/types'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const formatDate = (item: NewsItem) => {
  if (!item.sortDate) return item.date ?? ''
  const [y, m] = item.sortDate.split('-')
  return `${MONTHS[Number(m) - 1]} ${y}`
}

const TYPE_STYLE: Record<string, { label: string; color: string }> = {
  publication: { label: 'Paper', color: 'var(--tag-paper)' },
  release: { label: 'Release', color: 'var(--tag-release)' },
  news: { label: 'Milestone', color: 'var(--tag-milestone)' },
}

const INITIAL = 5

const isMulti = (item: NewsItem) => (item.detailItems?.length ?? 0) > 1

const LinkRow = ({ links }: { links: NewsLink[] }) => (
  <HStack spacing={3} flexShrink={0}>
    {links.map((l, i) => (
      <Link key={l.url + i} href={l.url} isExternal fontSize="xs" color="var(--accent-color)" display="inline-flex" alignItems="center" gap={1}>
        {l.icon && <DynamicIcon name={l.icon} boxSize={2.5} aria-hidden="true" />}
        {l.text}
      </Link>
    ))}
  </HStack>
)

/** Compact news list: date · type · one line, newest first */
const UpdatesList = ({ news }: { news: NewsItem[] }) => {
  const [showAll, setShowAll] = useState(false)
  const items = showAll ? news : news.slice(0, INITIAL)

  return (
    <Box>
      <Stack as="ul" listStyleType="none" spacing={0}>
        {items.map((item) => (
          <Flex
            as="li"
            key={item.sortDate + item.title}
            gap={[2, 4]}
            py={3}
            borderBottom="1px solid var(--border-color)"
            direction={['column', 'row']}
            align={['stretch', 'baseline']}
          >
            <HStack spacing={2} flexShrink={0} w={['auto', '150px']}>
              <Text fontFamily="mono" fontSize="xs" color="var(--muted-blue)" w="62px" flexShrink={0}>{formatDate(item)}</Text>
              <HStack spacing={1.5}>
                <Box boxSize="6px" borderRadius="full" bg={TYPE_STYLE[item.type]?.color ?? 'var(--secondary-text)'} flexShrink={0} />
                <Text fontSize="2xs" fontWeight="bold" letterSpacing="0.06em" textTransform="uppercase" color={TYPE_STYLE[item.type]?.color ?? 'var(--secondary-text)'}>
                  {TYPE_STYLE[item.type]?.label ?? item.type}
                </Text>
              </HStack>
            </HStack>
            <Box flex="1" minW={0}>
              <Text fontSize="sm" fontWeight="semibold" color="var(--heading-color)" lineHeight="1.45">
                {item.title}
                {item.secondaryBadge && (
                  <Box as="span" ml={2} px={1.5} py="1px" borderRadius="sm" fontSize="2xs" fontWeight="bold" bg="var(--accent-light)" color="var(--accent-color)" verticalAlign="middle">
                    {item.secondaryBadge}
                  </Box>
                )}
              </Text>
              {isMulti(item) ? (
                // One news item covering several papers: list each paper with its own links
                <Stack spacing={1} mt={1}>
                  {item.detailItems!.map((d) => (
                    <Flex key={d.title} gap={3} align="baseline" justify="space-between" direction={['column', 'row']}>
                      <Text fontSize="0.8125rem" color="var(--secondary-text)" lineHeight="1.5" minW={0}>
                        <Box as="span" color="var(--muted-blue)" mr={1.5} aria-hidden="true">↳</Box>
                        {d.title}
                      </Text>
                      <LinkRow links={d.links} />
                    </Flex>
                  ))}
                </Stack>
              ) : item.description && (
                <Text fontSize="0.8125rem" color="var(--secondary-text)" lineHeight="1.5" noOfLines={2}>{item.description}</Text>
              )}
            </Box>
            {!isMulti(item) && item.links.length > 0 && <LinkRow links={item.links} />}
          </Flex>
        ))}
      </Stack>
      {news.length > INITIAL && (
        <Button variant="link" size="sm" mt={3} color="var(--accent-color)" fontWeight="semibold" onClick={() => setShowAll((v) => !v)}>
          {showAll ? 'Show less' : `Show all ${news.length} updates`}
        </Button>
      )}
    </Box>
  )
}

export default UpdatesList
