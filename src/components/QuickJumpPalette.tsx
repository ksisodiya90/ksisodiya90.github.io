import { useMemo } from 'react';
import { CommandPalette } from '@astryxdesign/core/CommandPalette';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { createStaticSource } from '@astryxdesign/core/Typeahead';
import type { ThemeSlug } from '../astryx-themes';
import { ASTRYX_THEME_CATALOG, type PageRoute, type SystemId } from '../data/resumeData';

interface PaletteAction {
  id: string;
  label: string;
  auxiliaryData: {
    group: string;
    hint?: string;
  };
}

interface QuickJumpPaletteProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onNavigate: (route: PageRoute, sectionAnchor?: string) => void;
  onOpenSystem: (id: SystemId) => void;
  onOpenTerminal: () => void;
  onOpenThemeStudio: () => void;
  onSelectTheme: (slug: ThemeSlug) => void;
  onCopyEmail: () => void;
  onCopySummary: () => void;
  onDownloadResume: () => void;
  onPrint: () => void;
}

export function QuickJumpPalette({
  isOpen,
  onOpenChange,
  onNavigate,
  onOpenSystem,
  onOpenTerminal,
  onOpenThemeStudio,
  onSelectTheme,
  onCopyEmail,
  onCopySummary,
  onDownloadResume,
  onPrint,
}: QuickJumpPaletteProps) {
  const items: PaletteAction[] = useMemo(
    () => [
      {
        id: 'nav:overview',
        label: 'Go to Overview (Hero, Skills & Projects)',
        auxiliaryData: { group: 'Navigation', hint: 'Page' },
      },
      {
        id: 'nav:experience',
        label: 'Go to Experience & Background',
        auxiliaryData: { group: 'Navigation', hint: 'Page' },
      },
      {
        id: 'nav:contact',
        label: 'Go to Contact & Quick Summary',
        auxiliaryData: { group: 'Navigation', hint: 'Page' },
      },
      {
        id: 'nav:skills',
        label: 'Jump to Technical Stack (Skills)',
        auxiliaryData: { group: 'Navigation', hint: 'Section' },
      },
      {
        id: 'nav:projects',
        label: 'Jump to Selected Systems (Projects)',
        auxiliaryData: { group: 'Navigation', hint: 'Section' },
      },
      {
        id: 'sys:graphql-platform',
        label: 'Play Serverless Go GraphQL Platform Flow',
        auxiliaryData: { group: 'Architecture Walkthroughs', hint: 'Go · AppSync · CDK' },
      },
      {
        id: 'sys:telemetry-pipeline',
        label: 'Play Port of Rotterdam Telemetry Pipeline Flow',
        auxiliaryData: { group: 'Architecture Walkthroughs', hint: 'Go · MQTT' },
      },
      {
        id: 'sys:test-harness',
        label: 'Play GraphQL API Test Harness Flow',
        auxiliaryData: { group: 'Architecture Walkthroughs', hint: 'GitLab CI' },
      },
      {
        id: 'sys:maritime-alert-map',
        label: 'Play GMDE Maritime Alert Map MVP Flow',
        auxiliaryData: { group: 'Architecture Walkthroughs', hint: 'React · Maps' },
      },
      {
        id: 'act:download-pdf',
        label: 'Download Resume PDF',
        auxiliaryData: { group: 'Quick Actions', hint: 'PDF' },
      },
      {
        id: 'act:copy-summary',
        label: 'Copy Recruiter Snapshot',
        auxiliaryData: { group: 'Quick Actions', hint: 'Clipboard' },
      },
      {
        id: 'act:copy-email',
        label: 'Copy Email (ksisodiya90@gmail.com)',
        auxiliaryData: { group: 'Quick Actions', hint: 'Clipboard' },
      },
      {
        id: 'act:print',
        label: 'Print Complete Resume',
        auxiliaryData: { group: 'Quick Actions', hint: 'Print' },
      },
      {
        id: 'act:theme-studio',
        label: 'Open Appearance Settings (Neutral & Stone)',
        auxiliaryData: { group: 'Quick Actions', hint: 'Theme' },
      },
      {
        id: 'act:terminal',
        label: 'Open Interactive Developer Terminal',
        auxiliaryData: { group: 'Quick Actions', hint: 'CLI' },
      },
      ...ASTRYX_THEME_CATALOG.map((t) => ({
        id: `theme:${t.slug}`,
        label: `Switch Surface Theme: ${t.name}`,
        auxiliaryData: { group: 'Themes', hint: t.typography },
      })),
    ],
    [],
  );

  const searchSource = useMemo(() => createStaticSource(items), [items]);

  const handleSelect = (id: string) => {
    onOpenChange(false);
    if (id === 'nav:overview') onNavigate('overview');
    else if (id === 'nav:experience') onNavigate('experience');
    else if (id === 'nav:contact') onNavigate('contact');
    else if (id === 'nav:skills') onNavigate('overview', 'skills');
    else if (id === 'nav:projects') onNavigate('overview', 'projects');
    else if (id.startsWith('sys:')) onOpenSystem(id.slice(4) as SystemId);
    else if (id === 'act:terminal') onOpenTerminal();
    else if (id === 'act:theme-studio') onOpenThemeStudio();
    else if (id === 'act:download-pdf') onDownloadResume();
    else if (id === 'act:copy-summary') onCopySummary();
    else if (id === 'act:copy-email') onCopyEmail();
    else if (id === 'act:print') onPrint();
    else if (id.startsWith('theme:')) onSelectTheme(id.slice(6) as ThemeSlug);
  };

  return (
    <CommandPalette
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      searchSource={searchSource}
      onValueChange={handleSelect}
      label="Quick jump command palette"
      emptySearchText="No matching commands"
      renderItem={(item) => (
        <HStack hAlign="between" vAlign="center" width="100%" gap={3}>
          <Text type="body" color="primary">
            {item.label}
          </Text>
          {item.auxiliaryData.hint ? (
            <Text type="supporting" color="secondary">
              {item.auxiliaryData.hint}
            </Text>
          ) : null}
        </HStack>
      )}
    />
  );
}
