import { useEffect, useRef, useState } from 'react';
import { Card } from '@astryxdesign/core/Card';
import { Code } from '@astryxdesign/core/Code';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { HStack } from '@astryxdesign/core/HStack';
import { Icon } from '@astryxdesign/core/Icon';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { Token } from '@astryxdesign/core/Token';
import { VStack } from '@astryxdesign/core/VStack';
import { Terminal } from 'lucide-react';
import { themes, type ThemeSlug } from '../astryx-themes';
import type { PageRoute } from '../data/resumeData';

interface TermLine {
  id: number;
  text: string;
  tone: 'default' | 'accent' | 'secondary' | 'prompt';
}

interface TerminalDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  initialAnnouncement?: string | null;
  onClearAnnouncement?: () => void;
  onSwitchTheme: (slug: ThemeSlug) => void;
  onNavigate: (route: PageRoute) => void;
  onNotify: (message: string) => void;
}

const QUICK_COMMANDS = [
  'go test ./...',
  'whoami',
  'stack',
  'curl contact',
  'theme stone',
  'coffee',
  'sudo hire karan',
  'help',
];

const AUTOCOMPLETE_CMDS = [
  'help',
  'whoami',
  'stack',
  'go test ./...',
  'curl contact',
  'theme neutral',
  'theme stone',
  'theme butter',
  'theme matcha',
  'theme chocolate',
  'theme gothic',
  'theme y2k',
  'open overview',
  'open experience',
  'open contact',
  'coffee',
  'sudo hire karan',
  'clear',
];

export function TerminalDialog({
  isOpen,
  onOpenChange,
  initialAnnouncement,
  onClearAnnouncement,
  onSwitchTheme,
  onNavigate,
  onNotify,
}: TerminalDialogProps) {
  const nextIdRef = useRef(3);
  const timersRef = useRef<number[]>([]);
  const outputRef = useRef<HTMLElement | null>(null);

  const [lines, setLines] = useState<TermLine[]>([
    {
      id: 1,
      text: 'Karan Sisodiya CLI v2.0 · React 19 + Astryx Design System',
      tone: 'accent',
    },
    {
      id: 2,
      text: "Type 'help' or tap any quick command token above.",
      tone: 'secondary',
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const appendLine = (text: string, tone: TermLine['tone'] = 'default') => {
    const id = nextIdRef.current++;
    setLines((prev) => [...prev, { id, text, tone }]);
  };

  useEffect(() => {
    if (!isOpen) {
      clearTimers();
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && initialAnnouncement) {
      appendLine(initialAnnouncement, 'accent');
      onClearAnnouncement?.();
    }
  }, [isOpen, initialAnnouncement, onClearAnnouncement]);

  useEffect(() => {
    const el = outputRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [lines]);

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    setHistory((prev) => [trimmed, ...prev]);
    setHistIdx(-1);
    appendLine(`karan@ahmedabad:~$ ${trimmed}`, 'prompt');

    const low = trimmed.toLowerCase();

    if (low === 'clear' || low === 'cls') {
      clearTimers();
      setLines([]);
      return;
    }

    if (low === 'help' || low === '?') {
      appendLine('Available commands:', 'accent');
      appendLine('  whoami            Profile summary & availability');
      appendLine('  stack             Core backend, cloud, messaging, and frontend tools');
      appendLine('  go test ./...     Run live portfolio check suite');
      appendLine('  curl contact      JSON contact payload');
      appendLine(
        '  theme <name>      Switch Astryx theme (neutral|stone|butter|matcha|chocolate|gothic|y2k)',
      );
      appendLine('  open <tab>        Jump to overview | experience | contact');
      appendLine('  coffee            Brew a quick developer cup');
      appendLine('  sudo hire karan   Grant interview permissions');
      appendLine('  clear             Clear terminal output');
      return;
    }

    if (low === 'whoami') {
      appendLine('Karan Sisodiya — Software Engineer (Backend & AWS Cloud)', 'accent');
      appendLine(
        '5 years experience · Cloud Developer at Trelleborg Marine Systems · previously TCS; MCA, MSU Baroda',
      );
      appendLine(
        'Open to new roles · 60 days notice · Ahmedabad, Gujarat, India (IST)',
        'secondary',
      );
      return;
    }

    if (low === 'stack') {
      appendLine('Backend:   Go, Java, Spring Boot, Apache Camel, GraphQL', 'accent');
      appendLine('AWS Cloud: Lambda, AppSync, DynamoDB, Cognito, EKS, Secrets Manager');
      appendLine('Messaging: MQTT (Mosquitto), External RESTful APIs');
      appendLine('Frontend:  React 19, TypeScript, Astryx Design System, Material UI, Zod');
      appendLine('Delivery:  GitLab CI/CD, Azure DevOps, SonarQube, Claude Code / Codex');
      return;
    }

    if (low === 'go test ./...' || low === 'go test') {
      clearTimers();
      const steps: Array<[string, TermLine['tone']]> = [
        ['=== RUN   TestCognitoUsernameLookup', 'secondary'],
        [
          '    cognito_test.go:18: reused existing lookup — 0 new DynamoDB GSIs, 0 migrations',
          'secondary',
        ],
        ['--- PASS: TestCognitoUsernameLookup (0.00s)', 'accent'],
        ['=== RUN   TestWaterLevelUnitConversion', 'secondary'],
        [
          '    telemetry_test.go:24: cm -> m conversion verified before MQTT publish',
          'secondary',
        ],
        ['--- PASS: TestWaterLevelUnitConversion (0.00s)', 'accent'],
        ['=== RUN   TestGraphQLSchemaGate', 'secondary'],
        [
          '    harness_test.go:41: 13 deployed schemas · 3 roles · parallel GitLab CI (~2 min)',
          'secondary',
        ],
        ['--- PASS: TestGraphQLSchemaGate (0.01s)', 'accent'],
        ['PASS', 'accent'],
        ['ok   github.com/ksisodiya90/portfolio   0.042s', 'accent'],
      ];
      steps.forEach(([line, tone], idx) => {
        const timer = window.setTimeout(() => appendLine(line, tone), idx * 75);
        timersRef.current.push(timer);
      });
      return;
    }

    if (low === 'curl contact' || low === 'contact') {
      appendLine('{', 'accent');
      appendLine('  "name": "Karan Sisodiya",');
      appendLine('  "status": "Open to new roles",');
      appendLine('  "email": "ksisodiya90@gmail.com",');
      appendLine('  "portfolio": "https://ksisodiya90.github.io/",');
      appendLine('  "linkedin": "https://www.linkedin.com/in/ksisodiya90",');
      appendLine('  "github": "https://github.com/ksisodiya90",');
      appendLine('  "location": "Ahmedabad, India (IST)",');
      appendLine('  "notice_period": "60 days"');
      appendLine('}', 'accent');
      return;
    }

    if (low === 'coffee') {
      appendLine('     ( (', 'accent');
      appendLine('      ) )', 'accent');
      appendLine('   ........');
      appendLine('   |      |]');
      appendLine('   \\      /');
      appendLine("    `----'   HTTP 200 OK · Freshly brewed in Ahmedabad", 'accent');
      return;
    }

    if (low.startsWith('theme ')) {
      const slug = low.slice(6).trim() as ThemeSlug;
      if (slug in themes) {
        onSwitchTheme(slug);
        appendLine(`Switched Astryx theme to ${slug}.`, 'accent');
      } else {
        appendLine(
          `Unknown theme "${slug}". Try: ${Object.keys(themes).join(', ')}`,
          'secondary',
        );
      }
      return;
    }

    if (low.startsWith('open ')) {
      const dest = low.slice(5).trim() as PageRoute;
      if (dest === 'overview' || dest === 'experience' || dest === 'contact') {
        appendLine(`Opening ${dest}...`, 'accent');
        const timer = window.setTimeout(() => {
          onOpenChange(false);
          onNavigate(dest);
        }, 220);
        timersRef.current.push(timer);
      } else {
        appendLine(`Unknown tab "${dest}". Try: overview, experience, or contact.`, 'secondary');
      }
      return;
    }

    if (low === 'sudo hire karan' || low === 'hire karan' || low === 'hire') {
      appendLine('[sudo] permission granted immediately!', 'accent');
      appendLine('Opening Contact & Quick Summary...', 'secondary');
      const timer = window.setTimeout(() => {
        onOpenChange(false);
        onNavigate('contact');
        onNotify('Ready to chat — email & summary right here!');
      }, 600);
      timersRef.current.push(timer);
      return;
    }

    appendLine(
      `command not found: ${trimmed}. Type 'help' to see available commands.`,
      'secondary',
    );
  };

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
          title="karan@ahmedabad:~"
          subtitle="Interactive CLI · Press ` anytime"
          onOpenChange={onOpenChange}
          hasDivider
        />

        <HStack gap={1.5} wrap="wrap">
          {QUICK_COMMANDS.map((cmd) => (
            <Token
              key={cmd}
              label={cmd}
              size="sm"
              onClick={() => runCommand(cmd)}
            />
          ))}
        </HStack>

        <Card variant="muted" padding={4}>
          <VStack
            ref={outputRef}
            gap={1}
            height={260}
            isScrollable
            style={{ fontFamily: 'var(--font-family-code)' }}
          >
            {lines.map((line) => (
              <Text
                key={line.id}
                type="code"
                size="sm"
                color={
                  line.tone === 'accent'
                    ? 'accent'
                    : line.tone === 'secondary'
                      ? 'secondary'
                      : 'primary'
                }
                weight={line.tone === 'prompt' ? 'semibold' : 'normal'}
                style={{ whiteSpace: 'pre-wrap' }}
              >
                {line.text}
              </Text>
            ))}
          </VStack>
        </Card>

        <TextInput
          label="Terminal command"
          isLabelHidden
          value={inputValue}
          onChange={setInputValue}
          startIcon={<Icon icon={Terminal} size="sm" />}
          placeholder="Type a command (try: go test ./... or help) — Tab autocompletes"
          hasAutoFocus
          onEnter={() => {
            const cmd = inputValue;
            setInputValue('');
            runCommand(cmd);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp' && history.length > 0) {
              e.preventDefault();
              const next = Math.min(history.length - 1, histIdx + 1);
              setHistIdx(next);
              setInputValue(history[next]);
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              const next = Math.max(-1, histIdx - 1);
              setHistIdx(next);
              setInputValue(next >= 0 ? history[next] : '');
            } else if (e.key === 'Tab') {
              const val = inputValue.trim().toLowerCase();
              if (!val) return;
              const match = AUTOCOMPLETE_CMDS.find((c) => c.startsWith(val));
              if (match) {
                e.preventDefault();
                setInputValue(match);
              }
            }
          }}
        />

        <HStack gap={2} vAlign="center">
          <Text type="supporting" color="secondary">
            Tip: try <Code>go test ./...</Code>, <Code>theme matcha</Code>, or{' '}
            <Code>curl contact</Code>.
          </Text>
        </HStack>
      </VStack>
    </Dialog>
  );
}
