import { Box, VStack, Text, Image, HStack, Container, Grid, GridItem, Link, Heading, Tooltip, Flex } from '@chakra-ui/react'
import { motion } from 'framer-motion'
import { withBase } from '@/utils/asset'
import DynamicIcon from '../DynamicIcon'
import ProfileDetails from './ProfileDetails'
import ResearchTimeline from './ResearchTimeline'
import { useTranslation } from 'react-i18next'
import { heroSocialIcons } from '@/site.config'
import { useLocalizedData } from '@/hooks/useLocalizedData'

const MotionBox = motion(Box)

interface HeroSectionProps {
  title: string
  avatar: string
}

const HeroSection = ({ title, avatar }: HeroSectionProps) => {
  const { t } = useTranslation()
  const { siteOwner, siteConfig, experience, experienceTimeline, institutionLogos } = useLocalizedData()
  const textColor = 'var(--secondary-text)'

  return (
    <Box
      w="full"
      bg="var(--bg-color)"
      py={[3, 4, 6]}
      mt={[2, 3, 4]}
    >
      <Container maxW="page" px={[2, 4, 8]}>
        {/* Desktop: heading + details left, photo right. Phone: heading, photo, then details */}
        <Grid
          templateAreas={{ base: '"head" "photo" "details"', lg: '"head photo" "details photo"' }}
          templateColumns={{ base: '1fr', lg: '1fr auto' }}
          templateRows={{ lg: 'auto 1fr' }}
          columnGap={7}
          rowGap={{ base: 4, lg: 3 }}
        >
          <GridItem area="head" minW={0}>
            <Heading
              as="h1"
              fontSize={["lg", "xl", "3xl"]}
              fontWeight="bold"
              lineHeight="shorter"
              letterSpacing="-0.015em"
              textAlign={{ base: 'center', lg: 'left' }}
              w="full"
            >
              <Text as="span" aria-hidden="true" color="var(--muted-blue)" fontFamily="mono" fontSize="0.72em" mr={2}>
                $
              </Text>
              {t('hero.greeting')} {siteOwner.name.display}
            </Heading>

            <Box w="full" borderTop="1px dashed" borderColor="var(--border-color)" mt={[2, 3]} display={{ base: 'none', lg: 'block' }} />
          </GridItem>

          <GridItem area="details" minW={0}>
            <ProfileDetails
              education={experience.education.courses}
              experience={experienceTimeline}
              logos={institutionLogos}
            />
          </GridItem>

          <GridItem area="photo" justifySelf="center" alignSelf="start">
          <MotionBox
            flexShrink={0}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <VStack spacing={[2, 3]}>
              <Image
                src={withBase(`images/${avatar}`)}
                alt={title}
                borderRadius="xl"
                boxSize={["132px", "160px", "160px", "220px"]}
                objectFit="cover"
              />
              {/* Social icons row below avatar */}
              <HStack spacing={[1, 1.5]} justify="center">
                {heroSocialIcons.map((item) => (
                  <Tooltip key={item.label} label={item.label} fontSize="xs" hasArrow placement="bottom" openDelay={200}>
                    <Link href={item.href} isExternal _hover={{ textDecoration: 'none' }}>
                      <Box
                        p={1.5}
                        cursor="pointer"
                        color={textColor}
                        transition="all 0.2s"
                        _hover={{ color: item.color, transform: 'scale(1.2)' }}
                      >
                        <DynamicIcon name={item.icon} boxSize={[3, 3.5]} />
                      </Box>
                    </Link>
                  </Tooltip>
                ))}
              </HStack>
              <HStack spacing={4} justify="center">
                <Link
                  href={`mailto:${siteOwner.contact.academicEmail}`}
                  display="inline-flex"
                  alignItems="center"
                  gap={1.5}
                  color={textColor}
                  fontSize="xs"
                  _hover={{ color: 'var(--accent-color)' }}
                >
                  <DynamicIcon name="FaEnvelope" boxSize={3.5} aria-hidden="true" />
                  Email
                </Link>
                <Link
                  href={siteOwner.social.linkedin}
                  isExternal
                  display="inline-flex"
                  alignItems="center"
                  gap={1.5}
                  color={textColor}
                  fontSize="xs"
                  _hover={{ color: 'var(--accent-color)' }}
                >
                  <DynamicIcon name="FaLinkedin" boxSize={3.5} aria-hidden="true" />
                  LinkedIn
                </Link>
              </HStack>
              {((siteConfig.pets ?? []) as { name: string; emoji: string; image: string }[]).length > 0 && (
                <HStack spacing={[4, 5]} justify="center">
                  {((siteConfig.pets ?? []) as { name: string; emoji: string; image: string }[]).map((pet) => (
                    <VStack key={pet.name} spacing={2}>
                      {pet.image && (
                        <Image
                          src={pet.image}
                          alt={pet.name}
                          borderRadius="full"
                          boxSize={["40px", "50px"]}
                          objectFit="cover"
                        />
                      )}
                      <Text fontSize="sm" fontWeight="medium">{pet.name} {pet.emoji}</Text>
                    </VStack>
                  ))}
                </HStack>
              )}
            </VStack>
          </MotionBox>
          </GridItem>
        </Grid>

        <Box w="full" id="research" scrollMarginTop="88px" mt={[6, 8, 10]}>
          <Flex align="center" gap={3} mb={[3, 4]}>
            <Box h="2px" w="20px" bg="var(--muted-blue)" borderRadius="full" flexShrink={0} />
            <Heading size="md" fontWeight="semibold">{t('nav.research')}</Heading>
            <Box flex="1" h="1px" bg="var(--border-color)" />
          </Flex>
          <ResearchTimeline />
        </Box>
      </Container>
    </Box>
  )
}

export default HeroSection
