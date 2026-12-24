import { useEffect, useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Divider } from '@astryxdesign/core/Divider';
import { Grid } from '@astryxdesign/core/Grid';
import { HStack } from '@astryxdesign/core/HStack';
import { Icon } from '@astryxdesign/core/Icon';
import { Text } from '@astryxdesign/core/Text';
import { Token } from '@astryxdesign/core/Token';
import { VStack } from '@astryxdesign/core/VStack';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { SYSTEMS, type SystemId } from '../data/resumeData';
import { ArchitectureDiagram } from './ArchitectureDiagram';

interface SystemWalkthroughDialogProps {
  systemId: SystemId | null;
  onSelectSystem: (id: SystemId) => void;
  onClose: () => void;
}

export function SystemWalkthroughDialog({
  systemId,
  onSelectSystem,
  onClose,
}: SystemWalkthroughDialogProps) {
  const isOpen = systemId !== null;
  const activeIdx = Math.max(
    0,
    SYSTEMS.findIndex((s) => s.id === systemId),
  );
  const system = SYSTEMS[activeIdx] ?? SYSTEMS[0];

  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [systemId]);

  useEffect(() => {
    if (!isOpen || !isPlaying) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % system.steps.length);
    }, 2000);
    return () => window.clearInterval(timer);
  }, [isOpen, isPlaying, system.steps.length]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (e.shiftKey) {
          const prevIdx = (activeIdx - 1 + SYSTEMS.length) % SYSTEMS.length;
          onSelectSystem(SYSTEMS[prevIdx].id);
        } else {
          setIsPlaying(false);
          setStepIdx((prev) => (prev - 1 + system.steps.length) % system.steps.length);
        }
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (e.shiftKey) {
          const nextIdx = (activeIdx + 1) % SYSTEMS.length;
          onSelectSystem(SYSTEMS[nextIdx].id);
        } else {
          setIsPlaying(false);
          setStepIdx((prev) => (prev + 1) % system.steps.length);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, activeIdx, system.steps.length, onSelectSystem]);

  const currentStep = system.steps[stepIdx] ?? system.steps[0];

  const handlePrevSystem = () => {
    const prevIdx = (activeIdx - 1 + SYSTEMS.length) % SYSTEMS.length;
    onSelectSystem(SYSTEMS[prevIdx].id);
  };

  const handleNextSystem = () => {
    const nextIdx = (activeIdx + 1) % SYSTEMS.length;
    onSelectSystem(SYSTEMS[nextIdx].id);
  };

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          setIsPlaying(false);
          onClose();
        }
      }}
      width={780}
      maxHeight="88dvh"
      padding={5}
    >
      <VStack gap={4}>
        <DialogHeader
          title={system.title}
          subtitle={system.kicker}
          onOpenChange={(open) => {
            if (!open) {
              setIsPlaying(false);
              onClose();
            }
          }}
          hasDivider
        />

        <Card variant="muted" padding={4}>
          <ArchitectureDiagram
            systemId={system.id}
            activeNodes={currentStep ? currentStep.nodes : []}
            activeEdges={currentStep ? currentStep.edges : []}
            hasActiveStep={Boolean(currentStep)}
          />
        </Card>

        <Card variant="default" padding={3}>
          <VStack gap={3}>
            <HStack gap={2} wrap="wrap" vAlign="center">
              <Button
                label={isPlaying ? 'Pause' : 'Play'}
                variant={isPlaying ? 'primary' : 'secondary'}
                size="md"
                aria-pressed={isPlaying}
                icon={<Icon icon={isPlaying ? Pause : Play} size="sm" />}
                onClick={() => setIsPlaying((p) => !p)}
              />
              {system.steps.map((step, idx) => (
                <Button
                  key={step.label}
                  label={step.label}
                  variant={idx === stepIdx ? 'primary' : 'ghost'}
                  size="md"
                  aria-current={idx === stepIdx ? 'step' : undefined}
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx(idx);
                  }}
                />
              ))}
            </HStack>
            <VStack aria-live="polite" aria-atomic="true">
              <Text type="body" color="secondary" as="p">
                {currentStep
                  ? currentStep.text
                  : 'Press Play or pick a step to trace the flow through each component.'}
              </Text>
            </VStack>
          </VStack>
        </Card>

        <Grid columns={{ minWidth: 260, max: 2 }} gap={4}>
          <VStack gap={1.5}>
            <Text type="label" weight="semibold" color="primary">
              {system.leftLabel}
            </Text>
            <Text type="body" color="secondary" as="p">
              {system.leftText}
            </Text>
          </VStack>
          <VStack gap={1.5}>
            <Text type="label" weight="semibold" color="primary">
              {system.rightLabel}
            </Text>
            <Text type="body" color="secondary" as="p">
              {system.rightText}
            </Text>
          </VStack>
        </Grid>

        <Divider />

        <HStack hAlign="between" vAlign="center" wrap="wrap" gap={3}>
          <HStack gap={1.5} wrap="wrap">
            {system.tags.map((tag) => (
              <Token key={tag} label={tag} size="sm" />
            ))}
          </HStack>

          <HStack gap={2} wrap="nowrap">
            <Button
              label="Prev System"
              variant="ghost"
              size="md"
              icon={<Icon icon={ArrowLeft} size="sm" />}
              onClick={handlePrevSystem}
            />
            <Button
              label="Next System"
              variant="ghost"
              size="md"
              endContent={<Icon icon={ArrowRight} size="sm" />}
              onClick={handleNextSystem}
            />
          </HStack>
        </HStack>
      </VStack>
    </Dialog>
  );
}
