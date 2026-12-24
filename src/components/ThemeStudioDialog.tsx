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
  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      width={600}
      maxHeight="85dvh"
      padding={5}
    >
      <VStack gap={4}>
        <DialogHeader
          title="Appearance"
          subtitle="Choose color mode and theme surface"
          onOpenChange={onOpenChange}
          hasDivider
        />

        <VStack gap={2}>
          <Text type="label" weight="semibold">
            Color Mode
          </Text>
          <SegmentedControl
            label="Color mode"
            value={colorMode}
            onChange={(val) => onSelectMode(val as ColorMode)}
            size="md"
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
        </VStack>

        <SelectableCardGroup
          label="Surface Theme"
          value={themeSlug}
          onChange={(val) => onSelectTheme(val as ThemeSlug)}
          controlClassName="theme-cards-grid"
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
                  {item.slug === 'neutral' && (
                    <Text type="supporting" color="secondary" weight="medium">
                      Default
                    </Text>
                  )}
                </HStack>
                <Text type="supporting" color="secondary">
                  {item.tagline}
                </Text>
                <Text type="supporting" color="secondary">
                  Typography: {item.typography}
                </Text>
              </VStack>
            </SelectableCard>
          ))}
        </SelectableCardGroup>

        <Divider />

        <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2}>
          <Button
            label="Reset to Neutral (System)"
            variant="secondary"
            size="md"
            onClick={() => {
              onSelectTheme('neutral');
              onSelectMode('system');
            }}
          />
          <Button
            label="Done"
            variant="primary"
            size="md"
            onClick={() => onOpenChange(false)}
          />
        </HStack>
      </VStack>
    </Dialog>
  );
}
