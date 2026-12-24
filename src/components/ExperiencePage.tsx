import { useState } from 'react';
import { Badge } from '@astryxdesign/core/Badge';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Divider } from '@astryxdesign/core/Divider';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Icon } from '@astryxdesign/core/Icon';
import { List, ListItem } from '@astryxdesign/core/List';
import { Text } from '@astryxdesign/core/Text';
import { Token } from '@astryxdesign/core/Token';
import { VStack } from '@astryxdesign/core/VStack';
import { ArrowLeft, ArrowRight, Play } from 'lucide-react';
import {
  COURSES,
  EDUCATION,
  ROLES,
  type PageRoute,
  type RoleFilter,
  type SystemId,
} from '../data/resumeData';
import { formatTenure } from '../utils/helpers';

const ROLE_FILTERS: { id: RoleFilter; label: string }[] = [
  { id: 'all', label: 'All Roles' },
  { id: 'trelleborg', label: 'Trelleborg' },
  { id: 'tcs', label: 'TCS' },
  { id: 'msu', label: 'MSU Baroda' },
];

interface ExperiencePageProps {
  activeSkill: { key: string; label: string } | null;
  onClearSkill: () => void;
  onOpenSystem: (id: SystemId) => void;
  onNavigate: (route: PageRoute, sectionAnchor?: string) => void;
}

export function ExperiencePage({
  activeSkill,
  onClearSkill,
  onOpenSystem,
  onNavigate,
}: ExperiencePageProps) {
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
  const [matchesOnly, setMatchesOnly] = useState(false);

  const effectiveFilter = activeSkill ? 'all' : roleFilter;
  const visibleRoles =
    effectiveFilter === 'all'
      ? ROLES
      : ROLES.filter((r) => r.id === effectiveFilter);

  const matchCount = activeSkill
    ? ROLES.reduce(
        (sum, role) =>
          sum +
          role.bullets.filter((b) =>
            b.keywords.includes(activeSkill.key.toLowerCase()),
          ).length,
        0,
      )
    : 0;

  return (
    <VStack gap={8} width="100%">
      {/* Section 01: Career Timeline */}
      <VStack gap={4} as="section">
        <HStack hAlign="between" vAlign="end" wrap="wrap" gap={2}>
          <VStack gap={1}>
            <Text type="supporting" color="secondary" weight="semibold">
              01 / EXPERIENCE
            </Text>
            <Heading level={1} type="display-2" id="experience-heading" tabIndex={-1}>
              Career Timeline
            </Heading>
          </VStack>
          <Text type="supporting" color="secondary">
            Filter by company or launch any animated architecture walkthrough.
          </Text>
        </HStack>

        <HStack
          role="group"
          aria-label="Filter experience by company"
          gap={1.5}
          wrap="wrap"
        >
          {ROLE_FILTERS.map((f) => (
            <Button
              key={f.id}
              label={f.label}
              variant={effectiveFilter === f.id ? 'primary' : 'secondary'}
              size="md"
              aria-pressed={effectiveFilter === f.id}
              onClick={() => {
                if (activeSkill) {
                  setMatchesOnly(false);
                  onClearSkill();
                }
                setRoleFilter(f.id);
              }}
            />
          ))}
        </HStack>

        <Text as="p" role="status" aria-live="polite" data-sr-only="">
          {activeSkill
            ? `${matchCount} career highlights match ${activeSkill.label}.`
            : `Showing ${visibleRoles.length} ${visibleRoles.length === 1 ? 'role' : 'roles'}.`}
        </Text>

        {activeSkill && (
          <Banner
            status="info"
            title={
              matchCount === 1
                ? `1 highlight matches ${activeSkill.label}`
                : `${matchCount} highlights match ${activeSkill.label}`
            }
            description="Matching career achievements are labeled below."
            endContent={
              <HStack gap={2} wrap="wrap">
                <Button
                  label={matchesOnly ? 'Show all bullets' : 'Matches only'}
                  variant="ghost"
                  size="sm"
                  aria-pressed={matchesOnly}
                  onClick={() => setMatchesOnly((prev) => !prev)}
                />
                <Button
                  label="Skills"
                  variant="ghost"
                  size="sm"
                  icon={<Icon icon={ArrowLeft} size="sm" />}
                  onClick={() => onNavigate('overview', 'skills')}
                />
                <Button
                  label="Clear filter"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setMatchesOnly(false);
                    onClearSkill();
                  }}
                />
              </HStack>
            }
          />
        )}

        <VStack gap={4}>
          {visibleRoles.map((role) => {
            const duration = role.tenureStart
              ? formatTenure(role.tenureStart)
              : role.durationLabel;

            const renderedBullets =
              activeSkill && matchesOnly
                ? role.bullets.filter((b) =>
                    b.keywords.includes(activeSkill.key.toLowerCase()),
                  )
                : role.bullets;

            if (activeSkill && matchesOnly && renderedBullets.length === 0) {
              return null;
            }

            return (
              <Card key={role.id} padding={5}>
                <VStack gap={4}>
                  <HStack hAlign="between" vAlign="start" wrap="wrap" gap={3}>
                    <VStack gap={0.5}>
                      <Heading level={2}>{role.title}</Heading>
                      <Text type="large" color="secondary" weight="medium">
                        {role.company}
                      </Text>
                      {role.companyContext && (
                        <Text type="supporting" color="secondary">
                          {role.companyContext}
                        </Text>
                      )}
                    </VStack>

                    <VStack gap={0.5} hAlign="start">
                      <Text type="label" weight="semibold" hasTabularNumbers>
                        {role.period}
                        {duration ? ` · ${duration}` : ''}
                      </Text>
                      <Text type="supporting" color="secondary">
                        {role.location}
                      </Text>
                    </VStack>
                  </HStack>

                  <Divider />

                  <List listStyle="disc" density="balanced" edge="flush">
                    {renderedBullets.map((bullet) => {
                      const isMatch = activeSkill
                        ? bullet.keywords.includes(activeSkill.key.toLowerCase())
                        : false;
                      const isDimmed = Boolean(activeSkill && !isMatch);

                      return (
                        <ListItem
                          key={bullet.id}
                          align="first-line"
                          label={
                            <VStack gap={1.5} width="100%">
                              <HStack gap={2} wrap="wrap" vAlign="center">
                                {isMatch && <Badge label="Match" variant="info" />}
                                <Text
                                  type="body"
                                  color={isDimmed ? 'secondary' : 'primary'}
                                  weight={isMatch ? 'medium' : 'normal'}
                                >
                                  {bullet.text}
                                </Text>
                              </HStack>
                              {bullet.systemId && (
                                <HStack>
                                  <Button
                                    label="Play architecture flow"
                                    variant="ghost"
                                    size="sm"
                                    icon={<Icon icon={Play} size="sm" />}
                                    onClick={() => onOpenSystem(bullet.systemId!)}
                                  />
                                </HStack>
                              )}
                            </VStack>
                          }
                        />
                      );
                    })}
                  </List>

                  <Divider />

                  <HStack gap={1.5} wrap="wrap">
                    {role.tags.map((tag) => (
                      <Token key={tag} label={tag} size="sm" />
                    ))}
                  </HStack>
                </VStack>
              </Card>
            );
          })}
        </VStack>
      </VStack>

      <Divider />

      {/* Section 02: Education & Courses */}
      <VStack gap={4} as="section" id="credentials">
        <VStack gap={1}>
          <Text type="supporting" color="secondary" weight="semibold">
            02 / BACKGROUND
          </Text>
          <Heading level={2}>Education &amp; Courses</Heading>
        </VStack>

        <Grid columns={{ minWidth: 300, max: 2 }} gap={4}>
          <Card padding={5}>
            <VStack gap={3}>
              <Heading level={3}>Education</Heading>
              <Divider />
              <List hasDividers density="spacious" edge="flush">
                {EDUCATION.map((item) => (
                  <ListItem
                    key={item.title}
                    align="start"
                    label={
                      <Text type="label" weight="semibold">
                        {item.title}
                      </Text>
                    }
                    description={
                      <VStack gap={0.5}>
                        <Text type="body" color="secondary">
                          {item.org}
                        </Text>
                        <Text type="supporting" color="secondary" hasTabularNumbers>
                          {item.meta}
                        </Text>
                      </VStack>
                    }
                  />
                ))}
              </List>
            </VStack>
          </Card>

          <Card padding={5}>
            <VStack gap={3}>
              <Heading level={3}>Courses &amp; Training</Heading>
              <Divider />
              <List hasDividers density="spacious" edge="flush">
                {COURSES.map((item) => (
                  <ListItem
                    key={item.title}
                    align="start"
                    label={
                      <Text type="label" weight="semibold">
                        {item.title}
                      </Text>
                    }
                    description={
                      <VStack gap={0.5}>
                        <Text type="body" color="secondary">
                          {item.org}
                        </Text>
                        <Text type="supporting" color="secondary" hasTabularNumbers>
                          {item.meta}
                        </Text>
                      </VStack>
                    }
                  />
                ))}
              </List>
            </VStack>
          </Card>
        </Grid>
      </VStack>

      {/* Next Tab Banner */}
      <Card padding={5}>
        <HStack hAlign="between" vAlign="center" wrap="wrap" gap={3}>
          <VStack gap={0.5}>
            <Heading level={3}>Get in Touch or Copy Quick Summary</Heading>
            <Text type="body" color="secondary">
              Direct email, LinkedIn, GitHub, and a shareable recruiter snapshot.
            </Text>
          </VStack>
          <Button
            label="Open Contact"
            variant="primary"
            endContent={<Icon icon={ArrowRight} size="sm" />}
            onClick={() => onNavigate('contact')}
          />
        </HStack>
      </Card>
    </VStack>
  );
}
