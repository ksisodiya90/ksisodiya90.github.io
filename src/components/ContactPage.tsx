import { useMemo } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { CodeBlock } from '@astryxdesign/core/CodeBlock';
import { Divider } from '@astryxdesign/core/Divider';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Icon } from '@astryxdesign/core/Icon';
import { Link } from '@astryxdesign/core/Link';
import { List, ListItem } from '@astryxdesign/core/List';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { Download } from 'lucide-react';
import { PROFILE, buildQuickSummary } from '../data/resumeData';

interface ContactPageProps {
  istTime: string;
  onCopyEmail: () => void;
  onCopySummary: () => void;
  onDownloadResume: () => void;
}

export function ContactPage({
  istTime,
  onCopyEmail,
  onCopySummary,
  onDownloadResume,
}: ContactPageProps) {
  const quickSummary = useMemo(() => buildQuickSummary(), []);

  return (
    <VStack gap={8} width="100%">
      <VStack gap={2}>
        <Text type="supporting" color="secondary" weight="semibold">
          CONTACT · OPEN TO SENIOR BACKEND &amp; CLOUD ROLES
        </Text>
        <Heading level={1} type="display-2" id="contact-heading" tabIndex={-1}>
          Let’s build reliable cloud software.
        </Heading>
        <Text type="body" color="secondary" as="p" data-summary-measure="">
          Based in Ahmedabad, India (60 days notice, open to Remote or Hybrid) — glad to connect about Senior Backend &amp; AWS Cloud engineering, Go serverless architecture, or distributed product teams.
        </Text>
      </VStack>

      <Grid columns={{ minWidth: 320, max: 2 }} gap={4}>
        {/* Direct Contact Panel */}
        <Card padding={5}>
          <VStack gap={4} height="100%" vAlign="between">
            <VStack gap={3}>
              <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2}>
                <Heading level={2}>Direct Contact</Heading>
                <Text type="supporting" color="secondary">
                  Fastest via email or LinkedIn
                </Text>
              </HStack>

              <Divider />

              <List hasDividers density="spacious" edge="flush">
                <ListItem
                  label={
                    <Text type="supporting" color="secondary" weight="medium">
                      Email
                    </Text>
                  }
                  endContent={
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
                  }
                />

                <ListItem
                  label={
                    <Text type="supporting" color="secondary" weight="medium">
                      LinkedIn
                    </Text>
                  }
                  endContent={
                    <Link
                      href={PROFILE.linkedinUrl}
                      isExternalLink
                      weight="medium"
                    >
                      {PROFILE.linkedinHandle}
                    </Link>
                  }
                />

                <ListItem
                  label={
                    <Text type="supporting" color="secondary" weight="medium">
                      GitHub
                    </Text>
                  }
                  endContent={
                    <Link
                      href={PROFILE.githubUrl}
                      isExternalLink
                      weight="medium"
                    >
                      {PROFILE.githubHandle}
                    </Link>
                  }
                />

                <ListItem
                  label={
                    <Text type="supporting" color="secondary" weight="medium">
                      Location
                    </Text>
                  }
                  endContent={
                    <Text type="body" weight="medium">
                      Ahmedabad, India
                    </Text>
                  }
                />

                <ListItem
                  label={
                    <Text type="supporting" color="secondary" weight="medium">
                      Work Mode
                    </Text>
                  }
                  description={
                    <Text type="supporting" color="secondary">
                      India · EU · Global overlap
                    </Text>
                  }
                  endContent={
                    <Text type="body" weight="medium">
                      Remote / Hybrid
                    </Text>
                  }
                />

                <ListItem
                  label={
                    <Text type="supporting" color="secondary" weight="medium">
                      Notice Period
                    </Text>
                  }
                  endContent={
                    <Text type="body" weight="medium">
                      {PROFILE.noticePeriod}
                    </Text>
                  }
                />
              </List>
            </VStack>

            <VStack gap={3}>
              <Divider />
              <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2}>
                <HStack gap={2} vAlign="center" wrap="nowrap">
                  <StatusDot variant="success" label="Available" />
                  <Text type="supporting" color="secondary">
                    Open to Senior Backend &amp; AWS Cloud roles
                  </Text>
                </HStack>
                <HStack gap={1} vAlign="center" wrap="nowrap">
                  <Icon icon="clock" size="xsm" color="secondary" />
                  <Text type="supporting" color="secondary" hasTabularNumbers>
                    {istTime}
                  </Text>
                </HStack>
              </HStack>
            </VStack>
          </VStack>
        </Card>

        {/* Quick Summary Panel */}
        <Card padding={5}>
          <VStack gap={4} height="100%" vAlign="between">
            <VStack gap={3}>
              <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2}>
                <Heading level={2}>Quick Summary</Heading>
                <Text type="supporting" color="secondary">
                  Copyable recruiter snapshot
                </Text>
              </HStack>

              <Divider />

              <CodeBlock
                title="karan-sisodiya-summary.txt"
                language="plaintext"
                code={quickSummary}
                hasCopyButton={false}
                isWrapped
                size="sm"
                width="100%"
              />
            </VStack>

            <HStack gap={2} wrap="wrap">
              <Button
                label="Copy Summary"
                variant="primary"
                icon={<Icon icon="copy" size="sm" />}
                onClick={onCopySummary}
              />
              <Button
                label="Download PDF"
                variant="secondary"
                icon={<Icon icon={Download} size="sm" />}
                href={PROFILE.resumePdfPath}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  e.preventDefault();
                  onDownloadResume();
                }}
              />
            </HStack>
          </VStack>
        </Card>
      </Grid>
    </VStack>
  );
}
