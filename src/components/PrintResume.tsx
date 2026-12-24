import { Divider } from '@astryxdesign/core/Divider';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { List, ListItem } from '@astryxdesign/core/List';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import {
  COURSES,
  EDUCATION,
  PROFILE,
  ROLES,
  SKILL_GROUPS,
  getExperienceYearsLabel,
} from '../data/resumeData';
import { formatTenure } from '../utils/helpers';

export function PrintResume() {
  const experienceYears = getExperienceYearsLabel();

  return (
    <VStack as="article" data-print-only="" gap={4} width="100%">
      <VStack gap={1}>
        <Heading level={1} type="display-2">
          {PROFILE.name}
        </Heading>
        <Text type="large" weight="medium">
          {PROFILE.role} · {experienceYears}
        </Text>
        <Text type="supporting" color="secondary">
          {PROFILE.location} · {PROFILE.email} · {PROFILE.linkedinHandle} · {PROFILE.githubHandle} · ksisodiya90.github.io
        </Text>
        <Text type="supporting" color="secondary">
          {PROFILE.availability}
        </Text>
      </VStack>

      <Divider />

      <VStack gap={1} data-print-section="">
        <Heading level={2}>Summary</Heading>
        <Text type="body" as="p">
          {PROFILE.summary}
        </Text>
      </VStack>

      <Divider />

      <VStack gap={3}>
        <Heading level={2}>Experience</Heading>
        {ROLES.map((role) => {
          const duration = role.tenureStart
            ? formatTenure(role.tenureStart)
            : role.durationLabel;
          return (
            <VStack key={role.id} gap={1.5} data-print-section="">
              <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2}>
                <Text type="label" weight="semibold">
                  {role.title} — {role.company}
                </Text>
                <Text type="supporting" color="secondary">
                  {role.period}
                  {duration ? ` (${duration})` : ''} · {role.location}
                </Text>
              </HStack>
              <List listStyle="disc" density="compact" edge="flush">
                {role.bullets.map((bullet) => (
                  <ListItem
                    key={bullet.id}
                    align="first-line"
                    label={<Text type="body">{bullet.text}</Text>}
                  />
                ))}
              </List>
            </VStack>
          );
        })}
      </VStack>

      <Divider />

      <VStack gap={2} data-print-section="">
        <Heading level={2}>Technical Skills</Heading>
        {SKILL_GROUPS.map((group) => {
          const allLabels = [
            ...group.skills.map((s) => s.label),
            ...(group.supporting ?? []),
          ];
          return (
            <Text key={group.id} type="body" as="p">
              <strong>{group.title}:</strong> {allLabels.join(', ')}
            </Text>
          );
        })}
      </VStack>

      <Divider />

      <VStack gap={2} data-print-section="">
        <Heading level={2}>Education</Heading>
        {EDUCATION.map((item) => (
          <HStack key={item.title} hAlign="between" wrap="wrap" gap={2}>
            <Text type="body">
              <strong>{item.title}</strong>, {item.org}
            </Text>
            <Text type="supporting" color="secondary">
              {item.meta}
            </Text>
          </HStack>
        ))}
      </VStack>

      <Divider />

      <VStack gap={1.5} data-print-section="">
        <Heading level={2}>Courses &amp; Training</Heading>
        {COURSES.map((item) => (
          <HStack key={item.title} hAlign="between" wrap="wrap" gap={2}>
            <Text type="body">
              {item.title} — {item.org}
            </Text>
            <Text type="supporting" color="secondary">
              {item.meta}
            </Text>
          </HStack>
        ))}
      </VStack>
    </VStack>
  );
}
