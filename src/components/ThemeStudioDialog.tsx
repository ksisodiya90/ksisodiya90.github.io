import { Badge } from '@astryxdesign/core/Badge';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Divider } from '@astryxdesign/core/Divider';
import { HStack } from '@astryxdesign/core/HStack';
import { Icon } from '@astryxdesign/core/Icon';
import { RadioIndicator } from '@astryxdesign/core/Indicator';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { SelectableCard } from '@astryxdesign/core/SelectableCard';
import { SelectableCardGroup } from '@astryxdesign/core/SelectableCardGroup';
import { Text } from '@astryxdesign/core/Text';
import { VStack } from '@astryxdesign/core/VStack';
import { Monitor, Moon, Sun } from 'lucide-react';
import type { ThemeSlug } from '../astryx-themes';
import { ASTRYX_THEME_CATALOG } from '../data/resumeData';

export type ColorMode = 'system' | 'light' | 'dark';

interface ThemeStudioDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  themeSlug: ThemeSlug;
  colorMode: ColorMode;
  onSelectTheme: (slug: ThemeSlug) => void;
  onSelectMode: (mode: ColorMode) => void;
}

export function ThemeStudioDialog({
  isOpen,
  onOpenChange,
  themeSlug,
  colorMode,
  onSelectTheme,
  onSelectMode,
}: ThemeStudioDialogProps) {
  const isDarkOnly = themeSlug === 'gothic';

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      width={680}
      maxHeight="85dvh"
      padding={5}
    >
      <VStack gap={4}>
        <DialogHeader
          title="Astryx Theme Studio"
          subtitle="7 official Astryx themes · live CSS token switching"
          onOpenChange={onOpenChange}
          hasDivider
        />

        <VStack gap={2}>
          <Text type="label" weight="semibold">
            Color Mode
          </Text>
          <SegmentedControl
            label="Color mode"
            value={isDarkOnly ? 'dark' : colorMode}
            onChange={(val) => onSelectMode(val as ColorMode)}
            isDisabled={isDarkOnly}
            disabledMessage="Gothic is a dark-only Astryx theme"
            layout="fill"
          >
            <SegmentedControlItem
              value="system"
              label="System"
              icon={<Icon icon={Monitor} size="sm" />}
            />
            <SegmentedControlItem
              value="light"
              label="Light"
              icon={<Icon icon={Sun} size="sm" />}
            />
            <SegmentedControlItem
              value="dark"
              label="Dark"
              icon={<Icon icon={Moon} size="sm" />}
            />
          </SegmentedControl>
          {isDarkOnly && (
            <Banner
              status="info"
              title="Gothic is a dark-only Astryx theme"
              description="Switch to any other theme to toggle between light, dark, and system modes."
            />
          )}
        </VStack>

        <SelectableCardGroup
          label="Official Astryx Themes"
          value={themeSlug}
          onChange={(val) => onSelectTheme(val as ThemeSlug)}
          containerStyle={{ width: '100%' }}
          controlStyle={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 'var(--spacing-2)',
            width: '100%',
          }}
        >
          {ASTRYX_THEME_CATALOG.map((item) => (
            <SelectableCard
              key={item.slug}
              value={item.slug}
              label={item.name}
              padding={3}
              width="100%"
              renderIndicator={(props) => <RadioIndicator {...props} size="sm" />}
            >
              <VStack gap={1} width="100%">
                <HStack hAlign="between" vAlign="center" gap={2} width="100%">
                  <Text type="label" weight="semibold">
                    {item.name}
                  </Text>
                  {item.darkOnly ? (
                    <Badge label="Dark only" variant="neutral" />
                  ) : item.slug === 'neutral' ? (
                    <Badge label="Default" variant="info" />
                  ) : null}
                </HStack>
                <Text type="supporting" color="secondary">
                  {item.tagline}
                </Text>
                <Text type="supporting" color="placeholder">
                  {item.typography}
                </Text>
              </VStack>
            </SelectableCard>
          ))}
        </SelectableCardGroup>

        <Divider />

        <HStack hAlign="between" vAlign="center">
          <Button
            label="Reset to Neutral (System)"
            variant="secondary"
            size="sm"
            onClick={() => {
              onSelectTheme('neutral');
              onSelectMode('system');
            }}
          />
          <Button
            label="Done"
            variant="primary"
            size="sm"
            onClick={() => onOpenChange(false)}
          />
        </HStack>
      </VStack>
    </Dialog>
  );
}
