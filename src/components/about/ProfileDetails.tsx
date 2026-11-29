import { Badge, Box, Flex, Grid, Heading, HStack, Image, Link, Stack, Text } from '@chakra-ui/react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { Experience, ExperienceEntry } from '@/types'
import { withBase } from '@/utils/asset'
import { formatEducationPeriod, formatMonthRange } from '@/utils/period'

interface ProfileDetailsProps {
  education: Experience['education']['courses']
  experience: ExperienceEntry[]
  logos: Record<string, string>
}

const SectionHeading = ({ id, children }: { id: string; children: ReactNode }) => (
  <HStack spacing={2}>
    <Box aria-hidden="true" boxSize={2} borderRadius="full" bg="var(--muted-blue)" />
    <Heading as="h2" id={id} fontSize="sm" fontWeight="bold" letterSpacing="0.08em" textTransform="uppercase" color="inherit">
      {children}
    </Heading>
  </HStack>
)

const ProfileEntry = ({ title, logo, organization, organizationUrl, children }: {
  title: string
  logo?: string
  organization: string
  organizationUrl?: string
  children: ReactNode
}) => (
  <Flex as="li" align="start" gap={3}>
    <Flex
      boxSize={{ base: 9, sm: 10 }}
      flexShrink={0}
      align="center"
      justify="center"
      borderRadius="lg"
      borderWidth="1px"
      borderColor="var(--border-color)"
      bg="white"
    >
      <Image
        src={logo?.startsWith('/') ? withBase(logo) : logo}
        alt=""
        boxSize={6}
        objectFit="contain"
        fallback={<Text aria-hidden="true" color="gray.600" fontWeight="semibold">{organization.charAt(0)}</Text>}
      />
    </Flex>
    <Stack spacing={1} minW={0}>
      <Heading as="h3" fontSize="md" fontWeight="bold" lineHeight="shorter" color="inherit">{title}</Heading>
      <Text fontSize="sm" color="var(--secondary-text)" fontWeight="medium" lineHeight="short">
        {organizationUrl ? (
          <Link href={organizationUrl} isExternal color="var(--accent-color)" textDecoration="underline" _hover={{ textDecoration: 'underline' }}>
            {organization}
          </Link>
        ) : organization}
      </Text>
      {children}
    </Stack>
  </Flex>
)

const periodText = {
  fontSize: '0.8125rem',
  fontWeight: 'medium',
  lineHeight: '1.125rem',
  color: 'var(--muted-blue)',
} as const

const emphasizeSummary = (summary: string, terms: string[] = []) => {
  let offset = 0
  const parts = terms.flatMap<ReactNode>((term) => {
    const start = summary.indexOf(term, offset)
    if (start < 0 || !term) return []
    const preceding = summary.slice(offset, start)
    offset = start + term.length
    return [preceding, <Box as="strong" key={start} fontWeight="semibold" color="inherit">{term}</Box>]
  })
  return <>{parts}{summary.slice(offset)}</>
}

const ProfileDetails = ({ education, experience, logos }: ProfileDetailsProps) => {
  const { t } = useTranslation()
  const featured = experience.filter((entry) => entry.featured).sort((a, b) => b.start.localeCompare(a.start))

  if (education.length === 0 && featured.length === 0) return null

  return (
    <Grid
      w="full"
      templateColumns={{
        base: 'minmax(0, 1fr)',
        md: education.length && featured.length ? 'minmax(0, 0.95fr) minmax(0, 1.05fr)' : 'minmax(0, 1fr)',
      }}
      gap={{ base: 6, md: 7, xl: 8 }}
      py={2}
      color="var(--heading-color)"
    >
      {education.length > 0 && (
        <Stack as="section" aria-labelledby="profile-education" spacing={4}>
          <SectionHeading id="profile-education">Education</SectionHeading>
          <Stack as="ul" listStyleType="none" spacing={4}>
            {education.map((entry) => {
              const { course, institution, advisor, advisorUrl, details = [], honors = [] } = entry
              const advisorLabel = advisor ? 'Advisor: ' + advisor : undefined
              const credentials = [...details, ...honors]
              return (
                <ProfileEntry key={course} title={course} logo={logos[institution]} organization={institution}>
                  <Flex align="baseline" wrap="wrap" columnGap={3} rowGap={1}>
                    <Text {...periodText} whiteSpace="nowrap">
                      {formatEducationPeriod(entry, t('experience.present'))}
                    </Text>
                    {advisorLabel && (advisorUrl ? (
                      <Link
                        href={advisorUrl}
                        isExternal
                        display="inline-block"
                        px={2}
                        borderRadius="full"
                        bg="var(--accent-light)"
                        fontSize="xs"
                        fontWeight="semibold"
                        lineHeight={periodText.lineHeight}
                        color="var(--accent-color)"
                        textDecoration="none"
                        _hover={{ bg: 'var(--hover-color)', textDecoration: 'none' }}
                        _focusVisible={{ outline: '2px solid var(--accent-color)', outlineOffset: '2px' }}
                      >
                        {advisorLabel}
                      </Link>
                    ) : (
                      <Text {...periodText} color="var(--secondary-text)">{advisorLabel}</Text>
                    ))}
                  </Flex>
                  {credentials.length > 0 && (
                    <Flex wrap="wrap" gap={1.5} mt={1}>
                      {credentials.map((label) => (
                        <Badge
                          key={label}
                          px={2}
                          py={0.5}
                          borderRadius="full"
                          borderWidth="1px"
                          borderColor="var(--border-color)"
                          bg="var(--header-bg)"
                          color="var(--secondary-text)"
                          whiteSpace="normal"
                          textTransform="none"
                          fontSize="0.6875rem"
                          fontWeight="semibold"
                        >
                          {label}
                        </Badge>
                      ))}
                    </Flex>
                  )}
                </ProfileEntry>
              )
            })}
          </Stack>
        </Stack>
      )}

      {featured.length > 0 && (
        <Stack as="section" aria-labelledby="profile-experience" spacing={4}>
          <SectionHeading id="profile-experience">Research Experience</SectionHeading>
          <Stack as="ul" listStyleType="none" spacing={4}>
            {featured.map(({ title, company, companyUrl, location, start, end, summary, featured: detail }) => {
              const organization = detail?.organization ?? company
              return (
                <ProfileEntry key={company + start} title={title} logo={logos[company]} organization={organization} organizationUrl={companyUrl}>
                  <Text {...periodText}>
                    {formatMonthRange(start, end, t('experience.present'))}
                    {location && <Box as="span" color="var(--secondary-text)" fontWeight="normal"> · {location}</Box>}
                  </Text>
                  {summary && (
                    <Text fontSize="sm" color="var(--text-color)" lineHeight="1.5" pt={0.5}>
                      {emphasizeSummary(summary, detail?.emphasis)}
                    </Text>
                  )}
                </ProfileEntry>
              )
            })}
          </Stack>
        </Stack>
      )}
    </Grid>
  )
}

export default ProfileDetails
