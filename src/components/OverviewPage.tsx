import { useState } from 'react';
import { Badge } from '@astryxdesign/core/Badge';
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
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { Text } from '@astryxdesign/core/Text';
import { Token } from '@astryxdesign/core/Token';
import { VStack } from '@astryxdesign/core/VStack';
import { ArrowRight, Download, Play } from 'lucide-react';
import {
  CASE_STUDY,
  PROFILE,
  SKILL_CATEGORIES,
  SKILL_GROUPS,
  SYSTEMS,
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
  onNavigate: (route: PageRoute) => void;
  onCopyEmail: () => void;
}

export function OverviewPage({
  istTime,
  activeSkillKey,
  onSelectSkill,
  onOpenSystem,
  onNavigate,
  onCopyEmail,
}: OverviewPageProps) {
  const [skillCategory, setSkillCategory] = useState<SkillCategory>('all');
  const trelleborgTenure = formatTenure('2025-06');

  const visibleSkillGroups =
    skillCategory === 'all'
      ? SKILL_GROUPS
      : SKILL_GROUPS.filter((g) => g.id === skillCategory);

  return (
    <VStack gap={8} width="100%">
      {/* Hero Section */}
      <VStack gap={5}>
        <VStack gap={3}>
          <HStack gap={2} vAlign="center">
            <StatusDot variant="success" label="Open to new roles" isPulsing />
            <Text type="supporting" color="secondary" weight="medium">
              {PROFILE.location} · {PROFILE.experienceYears} · {PROFILE.specialty}
            </Text>
          </HStack>

          <Heading level={1} type="display-1" id="hero-heading">
            {PROFILE.name}
          </Heading>

          <Text type="large" color="secondary" weight="medium" as="p">
            {PROFILE.role}
          </Text>

          <Text
            type="body"
            color="secondary"
            as="p"
            style={{ maxWidth: '68ch', lineHeight: 1.6 }}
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
            label="Download Resume"
            variant="secondary"
            size="lg"
            icon={<Icon icon={Download} size="sm" />}
            href={PROFILE.resumePdfPath}
          />
          <Button
            label="LinkedIn"
            variant="ghost"
            size="lg"
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            endContent={<Icon icon="externalLink" size="sm" />}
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
                    Go · AWS Serverless · GraphQL
                  </Text>
                  <Text type="supporting" color="secondary">
                    AppSync, Lambda, DynamoDB, Cognito, MQTT, React/TS, GitLab CI/CD; previously Java on AWS EKS
                  </Text>
                </VStack>
              </MetadataListItem>

              <MetadataListItem label="Collaboration">
                <VStack gap={0.5}>
                  <Text type="label" weight="semibold">
                    Global Product Engineering
                  </Text>
                  <Text type="supporting" color="secondary">
                    India ↔ Denmark cross-timezone delivery across dev, test, and production
                  </Text>
                </VStack>
              </MetadataListItem>
            </MetadataList>

            <Divider />

            <HStack hAlign="between" vAlign="center" wrap="wrap" gap={3}>
              <HStack gap={2} vAlign="center" wrap="wrap">
                <StatusDot variant="success" label="Available for opportunities" />
                <Text type="label" weight="medium">
                  {PROFILE.availability}
                </Text>
                <Badge label={istTime} variant="neutral" icon={<Icon icon="clock" size="xsm" />} />
              </HStack>

              <HStack gap={2} vAlign="center">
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
            Filter by category, or select any interactive skill token to trace matching highlights in Experience.
          </Text>
        </HStack>

        <HStack isScrollable width="100%">
          <SegmentedControl
            label="Filter skills by category"
            value={skillCategory}
            onChange={(val) => setSkillCategory(val as SkillCategory)}
            size="sm"
          >
            {SKILL_CATEGORIES.map((cat) => (
              <SegmentedControlItem key={cat.id} value={cat.id} label={cat.label} />
            ))}
          </SegmentedControl>
        </HStack>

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
                      {group.skills.map((skill) =>
                        skill.key ? (
                          <Token
                            key={skill.label}
                            label={skill.label}
                            size="sm"
                            color={activeSkillKey === skill.key ? 'blue' : 'default'}
                            onClick={() => onSelectSkill(skill.key!, skill.label)}
                          />
                        ) : (
                          <Token
                            key={skill.label}
                            label={skill.label}
                            size="sm"
                            color="gray"
                          />
                        ),
                      )}
                    </HStack>
                  </VStack>
                }
              />
            ))}
          </List>
        </Card>

        <Text type="supporting" color="secondary">
          Interactive tokens cross-filter matching Experience bullets; neutral gray tokens list supporting tools used across these roles.
        </Text>
      </VStack>

      <Divider />

      {/* 02 / Featured Engineering Decision */}
      <VStack gap={4} as="section">
        <Card variant="muted" padding={5}>
          <VStack gap={4}>
            <HStack hAlign="between" vAlign="start" wrap="wrap" gap={3}>
              <VStack gap={1.5}>
                <HStack gap={2} vAlign="center">
                  <Badge label="Featured Decision" variant="info" />
                  <Text type="supporting" color="secondary" weight="semibold">
                    02 / ARCHITECTURE CASE STUDY
                  </Text>
                </HStack>
                <Heading level={2}>{CASE_STUDY.title}</Heading>
              </VStack>

              <Button
                label="Play animated flow"
                variant="secondary"
                size="sm"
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
            4 production systems — open any card for an interactive step-by-step architecture walkthrough.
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
                    <Badge label={sys.badge} variant={sys.badgeVariant} />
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
                    <HStack gap={1} vAlign="center">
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
