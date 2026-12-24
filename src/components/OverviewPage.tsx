import { useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { ClickableCard } from '@astryxdesign/core/ClickableCard';
import { Divider } from '@astryxdesign/core/Divider';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Icon } from '@astryxdesign/core/Icon';
import { Link } from '@astryxdesign/core/Link';
import { List, ListItem } from '@astryxdesign/core/List';
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { Text } from '@astryxdesign/core/Text';
import { Token } from '@astryxdesign/core/Token';
import { VStack } from '@astryxdesign/core/VStack';
import { ArrowRight, Check, Download, Filter, Play, Terminal } from 'lucide-react';
import {
  CASE_STUDY,
  PROFILE,
  ROLES,
  SKILL_CATEGORIES,
  SKILL_GROUPS,
  SYSTEMS,
  getExperienceYearsLabel,
  type PageRoute,
  type SkillCategory,
  type SystemId,
} from '../data/resumeData';
import { formatTenure } from '../utils/helpers';

interface OverviewPageProps {
  istTime: string;
  activeSkillKey: string | null;
  onSelectSkill: (key: string, label: string) => void;
  onOpenSystem: (id: SystemId) => void;
  onOpenTerminal: () => void;
  onNavigate: (route: PageRoute, sectionAnchor?: string) => void;
  onCopyEmail: () => void;
  onDownloadResume: () => void;
}

export function OverviewPage({
  istTime,
  activeSkillKey,
  onSelectSkill,
  onOpenSystem,
  onOpenTerminal,
  onNavigate,
  onCopyEmail,
  onDownloadResume,
}: OverviewPageProps) {
  const [skillCategory, setSkillCategory] = useState<SkillCategory>('all');
  const trelleborgTenure = formatTenure('2025-06');
  const experienceYears = getExperienceYearsLabel();

  const visibleSkillGroups =
    skillCategory === 'all'
      ? SKILL_GROUPS
      : SKILL_GROUPS.filter((g) => g.id === skillCategory);

  const visibleSkillCount = visibleSkillGroups.reduce(
    (sum, g) => sum + g.skills.length,
    0,
  );

  return (
    <VStack gap={8} width="100%">
      {/* Hero Section */}
      <VStack gap={5}>
        <VStack gap={3}>
          <Text type="supporting" color="secondary" weight="semibold">
            {PROFILE.location} · {experienceYears} · {PROFILE.specialty}
          </Text>

          <Heading level={1} type="display-1" id="hero-heading" tabIndex={-1}>
            {PROFILE.name}
          </Heading>

          <VStack gap={1}>
            <Text type="large" color="primary" weight="semibold" as="p">
              {PROFILE.role}
            </Text>
            <Text type="supporting" color="secondary" weight="medium" as="p">
              {PROFILE.targetLine}
            </Text>
          </VStack>

          <Text
            type="body"
            color="secondary"
            as="p"
            data-summary-measure=""
          >
            {PROFILE.summary}
          </Text>
        </VStack>

        <HStack gap={2} wrap="wrap" vAlign="center">
          <Button
            label="Contact & Summary"
            variant="primary"
            size="lg"
            endContent={<Icon icon={ArrowRight} size="sm" />}
            onClick={() => onNavigate('contact')}
          />
          <Button
            label="LinkedIn"
            variant="secondary"
            size="lg"
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            endContent={<Icon icon="externalLink" size="sm" />}
          />
          <Button
            label="Download Resume"
            variant="secondary"
            size="lg"
            icon={<Icon icon={Download} size="sm" />}
            href={PROFILE.resumePdfPath}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              e.preventDefault();
              onDownloadResume();
            }}
          />
          <Button
            label="Try Terminal"
            variant="secondary"
            size="lg"
            icon={<Icon icon={Terminal} size="sm" />}
            onClick={onOpenTerminal}
          />
          <Button
            label="GitHub"
            variant="ghost"
            size="lg"
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            endContent={<Icon icon="externalLink" size="sm" />}
          />
        </HStack>

        {/* At-a-glance Metadata Ledger */}
        <Card padding={5}>
          <VStack gap={4}>
            <MetadataList columns="multi" orientation="vertical">
              <MetadataListItem label="Current Role">
                <VStack gap={0.5}>
                  <Text type="label" weight="semibold">
                    Cloud Developer
                  </Text>
                  <Text type="supporting" color="secondary">
                    Trelleborg Marine Systems India · Jun 2025 – Present ({trelleborgTenure})
                  </Text>
                </VStack>
              </MetadataListItem>

              <MetadataListItem label="Core Stack">
                <VStack gap={0.5}>
                  <Text type="label" weight="semibold">
                    Go · AWS Serverless · CDK (Go)
                  </Text>
                  <Text type="supporting" color="secondary">
                    AppSync GraphQL, Lambda, DynamoDB, Cognito, CloudFormation, MQTT, React/TS; previously Java on AWS EKS
                  </Text>
                </VStack>
              </MetadataListItem>

              <MetadataListItem label="Work & Timezone">
                <VStack gap={0.5}>
                  <Text type="label" weight="semibold">
                    Remote / Hybrid · India ↔ EU
                  </Text>
                  <Text type="supporting" color="secondary">
                    Daily cross-timezone delivery with Denmark product team · 60 days notice
                  </Text>
                </VStack>
              </MetadataListItem>
            </MetadataList>

            <Divider />

            <HStack hAlign="between" vAlign="center" wrap="wrap" gap={3}>
              <HStack gap={3} vAlign="center" wrap="wrap">
                <HStack gap={2} vAlign="center" wrap="nowrap">
                  <StatusDot variant="success" label="Open to new roles" />
                  <Text type="label" weight="medium">
                    {PROFILE.availability}
                  </Text>
                </HStack>
                <HStack gap={1} vAlign="center" wrap="nowrap">
                  <Icon icon="clock" size="xsm" color="secondary" />
                  <Text type="supporting" color="secondary" hasTabularNumbers>
                    {istTime}
                  </Text>
                </HStack>
              </HStack>

              <HStack gap={2} vAlign="center" wrap="wrap">
                <Link href={`mailto:${PROFILE.email}`} weight="medium">
                  {PROFILE.email}
                </Link>
                <Button
                  label="Copy"
                  variant="secondary"
                  size="sm"
                  icon={<Icon icon="copy" size="sm" />}
                  onClick={onCopyEmail}
                />
              </HStack>
            </HStack>
          </VStack>
        </Card>

        {/* Compact Career Snapshot */}
        <Card padding={4}>
          <VStack gap={3}>
            <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2}>
              <Text type="supporting" color="secondary" weight="semibold">
                CAREER SNAPSHOT · {experienceYears.toUpperCase()}
              </Text>
              <Button
                label="Full timeline"
                variant="ghost"
                size="sm"
                endContent={<Icon icon={ArrowRight} size="sm" />}
                onClick={() => onNavigate('experience')}
              />
            </HStack>

            <Divider />

            <List hasDividers density="compact" edge="flush">
              {ROLES.map((role) => {
                const duration = role.tenureStart
                  ? formatTenure(role.tenureStart)
                  : role.durationLabel;
                return (
                  <ListItem
                    key={role.id}
                    align="start"
                    label={
                      <Text type="label" weight="semibold">
                        {role.title} · {role.company}
                      </Text>
                    }
                    description={
                      <Text type="supporting" color="secondary" hasTabularNumbers>
                        {role.period}
                        {duration ? ` (${duration})` : ''} · {role.location}
                      </Text>
                    }
                  />
                );
              })}
            </List>
          </VStack>
        </Card>
      </VStack>

      <Divider />

      {/* 01 / Technical Stack */}
      <VStack gap={4} as="section" id="skills">
        <HStack hAlign="between" vAlign="end" wrap="wrap" gap={2}>
          <VStack gap={1}>
            <Text type="supporting" color="secondary" weight="semibold">
              01 / SKILLS
            </Text>
            <Heading level={2}>Technical Stack</Heading>
          </VStack>
          <Text type="supporting" color="secondary">
            Select any skill chip to trace matching highlights in Experience.
          </Text>
        </HStack>

        <HStack
          role="group"
          aria-label="Filter skills by category"
          gap={1.5}
          wrap="wrap"
        >
          {SKILL_CATEGORIES.map((cat) => (
            <Button
              key={cat.id}
              label={cat.label}
              variant={skillCategory === cat.id ? 'primary' : 'secondary'}
              size="md"
              aria-pressed={skillCategory === cat.id}
              onClick={() => setSkillCategory(cat.id)}
            />
          ))}
        </HStack>

        <Text as="p" role="status" aria-live="polite" data-sr-only="">
          Showing {visibleSkillCount} filterable skills across {visibleSkillGroups.length}{' '}
          {visibleSkillGroups.length === 1 ? 'category' : 'categories'}.
        </Text>

        <Card padding={0}>
          <List hasDividers density="spacious">
            {visibleSkillGroups.map((group) => (
              <ListItem
                key={group.id}
                align="start"
                label={
                  <VStack gap={2} width="100%">
                    <Text type="label" weight="semibold" color="primary">
                      {group.title}
                    </Text>
                    <HStack gap={1.5} wrap="wrap">
                      {group.skills.map((skill) => {
                        const isSelected = activeSkillKey === skill.key;
                        return (
                          <Button
                            key={skill.label}
                            label={skill.label}
                            size="sm"
                            variant={isSelected ? 'primary' : 'secondary'}
                            icon={
                              <Icon
                                icon={isSelected ? Check : Filter}
                                size="xsm"
                              />
                            }
                            aria-pressed={isSelected}
                            tooltip={`Filter Experience highlights by ${skill.label}`}
                            onClick={() => onSelectSkill(skill.key, skill.label)}
                          />
                        );
                      })}
                    </HStack>
                    {group.supporting && group.supporting.length > 0 && (
                      <Text type="supporting" color="secondary">
                        Also used: {group.supporting.join(' · ')}
                      </Text>
                    )}
                  </VStack>
                }
              />
            ))}
          </List>
        </Card>
      </VStack>

      <Divider />

      {/* 02 / Featured Engineering Decision */}
      <VStack gap={4} as="section">
        <Card variant="muted" padding={5}>
          <VStack gap={4}>
            <HStack hAlign="between" vAlign="start" wrap="wrap" gap={3}>
              <VStack gap={1.5}>
                <Text type="supporting" color="secondary" weight="semibold">
                  {CASE_STUDY.kicker}
                </Text>
                <Heading level={2}>{CASE_STUDY.title}</Heading>
              </VStack>

              <Button
                label="Play animated flow"
                variant="secondary"
                size="md"
                icon={<Icon icon={Play} size="sm" />}
                onClick={() => onOpenSystem(CASE_STUDY.systemId)}
              />
            </HStack>

            <Grid columns={{ minWidth: 220, max: 3 }} gap={3}>
              {CASE_STUDY.steps.map((step) => (
                <Card
                  key={step.label}
                  variant={step.isOutcome ? 'green' : 'default'}
                  padding={4}
                >
                  <VStack gap={1.5}>
                    <Text
                      type="supporting"
                      weight="semibold"
                      color={step.isOutcome ? 'primary' : 'secondary'}
                    >
                      {step.label}
                    </Text>
                    <Text type="body" color="primary" as="p">
                      {step.text}
                    </Text>
                  </VStack>
                </Card>
              ))}
            </Grid>
          </VStack>
        </Card>
      </VStack>

      <Divider />

      {/* 03 / Selected Systems */}
      <VStack gap={4} as="section" id="projects">
        <HStack hAlign="between" vAlign="end" wrap="wrap" gap={2}>
          <VStack gap={1}>
            <Text type="supporting" color="secondary" weight="semibold">
              03 / PROJECTS
            </Text>
            <Heading level={2}>Selected Systems</Heading>
          </VStack>
          <Text type="supporting" color="secondary">
            4 selected systems — open any card for an interactive step-by-step architecture walkthrough.
          </Text>
        </HStack>

        <Grid columns={{ minWidth: 320, max: 2 }} gap={4}>
          {SYSTEMS.map((sys) => (
            <ClickableCard
              key={sys.id}
              label={`Inspect ${sys.title} architecture flow`}
              padding={5}
              onClick={() => onOpenSystem(sys.id)}
            >
              <VStack gap={4} height="100%" vAlign="between">
                <VStack gap={2}>
                  <HStack hAlign="between" vAlign="center" gap={2} wrap="wrap">
                    <Text type="supporting" color="secondary" weight="semibold">
                      {sys.indexLabel}
                    </Text>
                    <Text type="supporting" color="secondary" weight="medium">
                      {sys.stackLabel}
                    </Text>
                  </HStack>

                  <Heading level={3}>{sys.title}</Heading>

                  <Text type="body" color="secondary" as="p">
                    {sys.description}
                  </Text>
                </VStack>

                <VStack gap={3}>
                  <Divider />
                  <HStack hAlign="between" vAlign="center" gap={2} wrap="wrap">
                    <HStack gap={1} wrap="wrap">
                      {sys.cardTags.map((tag) => (
                        <Token key={tag} label={tag} size="sm" />
                      ))}
                    </HStack>
                    <HStack gap={1} vAlign="center" wrap="nowrap">
                      <Icon icon={Play} size="xsm" color="accent" />
                      <Text type="supporting" color="accent" weight="semibold">
                        Play flow
                      </Text>
                    </HStack>
                  </HStack>
                </VStack>
              </VStack>
            </ClickableCard>
          ))}
        </Grid>
      </VStack>

      {/* Next Tab Banner */}
      <Card padding={5}>
        <HStack hAlign="between" vAlign="center" wrap="wrap" gap={3}>
          <VStack gap={0.5}>
            <Heading level={3}>Full Career Timeline &amp; Background</Heading>
            <Text type="body" color="secondary">
              Explore Trelleborg, TCS, and MSU roles alongside education and courses.
            </Text>
          </VStack>
          <Button
            label="Open Experience"
            variant="primary"
            endContent={<Icon icon={ArrowRight} size="sm" />}
            onClick={() => onNavigate('experience')}
          />
        </HStack>
      </Card>
    </VStack>
  );
}
