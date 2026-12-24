import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { AppShell } from '@astryxdesign/core/AppShell';
import { Avatar } from '@astryxdesign/core/Avatar';
import { Button } from '@astryxdesign/core/Button';
import { Divider } from '@astryxdesign/core/Divider';
import { HStack } from '@astryxdesign/core/HStack';
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Link } from '@astryxdesign/core/Link';
import { List, ListItem } from '@astryxdesign/core/List';
import { MobileNav } from '@astryxdesign/core/MobileNav';
import { Section } from '@astryxdesign/core/Section';
import { Text } from '@astryxdesign/core/Text';
import { Theme } from '@astryxdesign/core/theme';
import { ToastViewport, useToast } from '@astryxdesign/core/Toast';
import { TopNav, TopNavHeading, TopNavItem } from '@astryxdesign/core/TopNav';
import { VStack } from '@astryxdesign/core/VStack';
import {
  Briefcase,
  Download,
  Home,
  Mail,
  Moon,
  Palette,
  Printer,
  Sun,
  Terminal,
} from 'lucide-react';
import {
  defaultThemeSlug,
  themeModes,
  themes,
  type ThemeSlug,
} from './astryx-themes';
import { OverviewPage } from './components/OverviewPage';
import { PrintResume } from './components/PrintResume';
import type { ColorMode } from './components/ThemeStudioDialog';
import {
  ASTRYX_THEME_CATALOG,
  PROFILE,
  buildQuickSummary,
  type PageRoute,
  type SystemId,
} from './data/resumeData';
import {
  copyToClipboard,
  formatIstTime,
  safeStorageGet,
  safeStorageSet,
} from './utils/helpers';

const ExperiencePage = lazy(() =>
  import('./components/ExperiencePage').then((m) => ({ default: m.ExperiencePage })),
);
const ContactPage = lazy(() =>
  import('./components/ContactPage').then((m) => ({ default: m.ContactPage })),
);
const QuickJumpPalette = lazy(() =>
  import('./components/QuickJumpPalette').then((m) => ({ default: m.QuickJumpPalette })),
);
const SystemWalkthroughDialog = lazy(() =>
  import('./components/SystemWalkthroughDialog').then((m) => ({
    default: m.SystemWalkthroughDialog,
  })),
);
const ThemeStudioDialog = lazy(() =>
  import('./components/ThemeStudioDialog').then((m) => ({
    default: m.ThemeStudioDialog,
  })),
);
const TerminalDialog = lazy(() =>
  import('./components/TerminalDialog').then((m) => ({ default: m.TerminalDialog })),
);

const KONAMI_SEQUENCE = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];

const ROUTE_META: Record<PageRoute, { title: string; headingId: string; label: string }> = {
  overview: {
    title: 'Karan Sisodiya — Backend & AWS Cloud Software Engineer',
    headingId: 'hero-heading',
    label: 'Overview',
  },
  experience: {
    title: 'Experience — Karan Sisodiya',
    headingId: 'experience-heading',
    label: 'Experience',
  },
  contact: {
    title: 'Contact — Karan Sisodiya',
    headingId: 'contact-heading',
    label: 'Contact',
  },
};

function parseHashRoute(hash: string): { route: PageRoute; anchor?: string } {
  const clean = hash.replace(/^#/, '').toLowerCase();
  if (clean === 'experience') return { route: 'experience' };
  if (clean === 'credentials') return { route: 'experience', anchor: 'credentials' };
  if (clean === 'contact') return { route: 'contact' };
  if (clean === 'skills') return { route: 'overview', anchor: 'skills' };
  if (clean === 'projects' || clean === 'systems') {
    return { route: 'overview', anchor: 'projects' };
  }
  return { route: 'overview' };
}

function getInitialTheme(): ThemeSlug {
  const saved = safeStorageGet('ks-astryx-theme') as ThemeSlug | null;
  if (saved && saved in themes) return saved;
  return defaultThemeSlug;
}

function getInitialMode(): ColorMode {
  const saved = safeStorageGet('ks-astryx-mode');
  if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
  return 'system';
}

function isEditableElement(el: Element | null): boolean {
  if (!el) return false;
  const tag = el.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return (el as HTMLElement).isContentEditable === true;
}

function scrollToElementWithRetry(
  id: string,
  behavior: ScrollBehavior,
  attempts = 12,
): () => void {
  let timer: number | null = null;
  let cancelled = false;
  const run = (left: number) => {
    if (cancelled) return;
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior, block: 'start' });
      return;
    }
    if (left > 0) {
      timer = window.setTimeout(() => run(left - 1), 60);
    }
  };
  run(attempts);
  return () => {
    cancelled = true;
    if (timer !== null) window.clearTimeout(timer);
  };
}

function focusHeadingWithRetry(id: string, attempts = 12): () => void {
  let timer: number | null = null;
  let cancelled = false;
  const run = (left: number) => {
    if (cancelled) return;
    const el = document.getElementById(id);
    if (el) {
      el.focus({ preventScroll: true });
      return;
    }
    if (left > 0) {
      timer = window.setTimeout(() => run(left - 1), 60);
    }
  };
  run(attempts);
  return () => {
    cancelled = true;
    if (timer !== null) window.clearTimeout(timer);
  };
}

interface ResumeShellProps {
  themeSlug: ThemeSlug;
  colorMode: ColorMode;
  effectiveMode: 'light' | 'dark' | 'system';
  prefersDarkSystem: boolean;
  onSelectTheme: (slug: ThemeSlug) => void;
  onSelectMode: (mode: ColorMode) => void;
}

function ResumeShell({
  themeSlug,
  colorMode,
  effectiveMode,
  prefersDarkSystem,
  onSelectTheme,
  onSelectMode,
}: ResumeShellProps) {
  const showToast = useToast();

  const [route, setRoute] = useState<PageRoute>(() =>
    parseHashRoute(window.location.hash).route,
  );
  const [routeAnnouncement, setRouteAnnouncement] = useState('');
  const [activeSkill, setActiveSkill] = useState<{ key: string; label: string } | null>(
    null,
  );
  const [activeSystemId, setActiveSystemId] = useState<SystemId | null>(null);
  const [isThemeOpen, setIsThemeOpen] = useState(false);
  const [isTerminalOpen, setIsTerminalOpen] = useState(false);
  const [terminalNote, setTerminalNote] = useState<string | null>(null);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [istTime, setIstTime] = useState<string>(() => formatIstTime());

  const konamiPosRef = useRef(0);
  const hasInteractedNavRef = useRef(false);
  const cancelScrollRef = useRef<(() => void) | null>(null);

  const notify = useCallback(
    (message: string) => {
      showToast({
        body: message,
        uniqueID: 'ks-resume-toast',
        autoHideDuration: 2400,
      });
    },
    [showToast],
  );

  const navigate = useCallback((nextRoute: PageRoute, sectionAnchor?: string) => {
    hasInteractedNavRef.current = true;
    setRoute(nextRoute);
    setIsMobileNavOpen(false);
    setRouteAnnouncement(`Navigated to ${ROUTE_META[nextRoute].label}`);

    const targetHash = `#${sectionAnchor ?? nextRoute}`;
    if (window.location.hash !== targetHash) {
      try {
        window.history.pushState(null, '', targetHash);
      } catch {
        window.location.hash = targetHash;
      }
    }

    cancelScrollRef.current?.();
    if (sectionAnchor) {
      const reduced =
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      cancelScrollRef.current = scrollToElementWithRetry(
        sectionAnchor,
        reduced ? 'auto' : 'smooth',
      );
    } else {
      cancelScrollRef.current = null;
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  // Sync document.title and programmatic heading focus on route changes
  useEffect(() => {
    const meta = ROUTE_META[route];
    document.title = meta.title;
    if (hasInteractedNavRef.current) {
      return focusHeadingWithRetry(meta.headingId);
    }
    return undefined;
  }, [route]);

  // Handle initial deep-link section anchor on mount + hashchange/popstate
  useEffect(() => {
    const initial = parseHashRoute(window.location.hash);
    if (initial.anchor) {
      cancelScrollRef.current?.();
      cancelScrollRef.current = scrollToElementWithRetry(initial.anchor, 'auto');
    }

    const onHash = () => {
      const parsed = parseHashRoute(window.location.hash);
      hasInteractedNavRef.current = true;
      setRoute(parsed.route);
      setRouteAnnouncement(`Navigated to ${ROUTE_META[parsed.route].label}`);
      cancelScrollRef.current?.();
      if (parsed.anchor) {
        const reduced =
          window.matchMedia &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        cancelScrollRef.current = scrollToElementWithRetry(
          parsed.anchor,
          reduced ? 'auto' : 'smooth',
        );
      } else {
        cancelScrollRef.current = null;
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };

    window.addEventListener('hashchange', onHash);
    window.addEventListener('popstate', onHash);
    return () => {
      cancelScrollRef.current?.();
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('popstate', onHash);
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setIstTime(formatIstTime()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const handleCopyEmail = useCallback(async () => {
    const ok = await copyToClipboard(PROFILE.email);
    notify(
      ok
        ? `Copied ${PROFILE.email} to clipboard`
        : 'Copy unavailable — select email manually',
    );
  }, [notify]);

  const handleCopySummary = useCallback(async () => {
    const ok = await copyToClipboard(buildQuickSummary());
    notify(
      ok
        ? 'Recruiter summary copied to clipboard'
        : 'Copy unavailable — select text manually',
    );
  }, [notify]);

  const handleDownloadResume = useCallback(() => {
    const a = document.createElement('a');
    a.href = PROFILE.resumePdfPath;
    a.download = 'Resume_Karan_Sisodiya.pdf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    notify('Downloading Resume_Karan_Sisodiya.pdf');
  }, [notify]);

  const handleSelectTheme = useCallback(
    (slug: ThemeSlug) => {
      onSelectTheme(slug);
      const meta = ASTRYX_THEME_CATALOG.find((t) => t.slug === slug);
      notify(`Surface theme: ${meta ? meta.name : slug}`);
    },
    [onSelectTheme, notify],
  );

  const handleToggleLightDark = useCallback(() => {
    const currentlyDark =
      effectiveMode === 'dark' || (effectiveMode === 'system' && prefersDarkSystem);
    const next: ColorMode = currentlyDark ? 'light' : 'dark';
    onSelectMode(next);
    notify(`Mode: ${next === 'dark' ? 'Dark' : 'Light'}`);
  }, [effectiveMode, prefersDarkSystem, onSelectMode, notify]);

  const handleSelectSkill = useCallback(
    (key: string, label: string) => {
      if (activeSkill?.key === key) {
        setActiveSkill(null);
        notify(`Cleared ${label} filter`);
        return;
      }
      setActiveSkill({ key, label });
      navigate('experience');
    },
    [activeSkill, navigate, notify],
  );

  const handleClearTerminalNote = useCallback(() => {
    setTerminalNote(null);
  }, []);

  // Global keyboard shortcuts: Cmd/Ctrl+K (WCAG 2.1.4 compliant) + guarded Konami easter egg
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsTerminalOpen(false);
        setIsThemeOpen(false);
        setActiveSystemId(null);
        setIsPaletteOpen((prev) => !prev);
        return;
      }

      const anyDialogOpen =
        isPaletteOpen || isTerminalOpen || isThemeOpen || activeSystemId !== null;
      if (
        anyDialogOpen ||
        isEditableElement(document.activeElement) ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      ) {
        return;
      }

      const keyLower = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (keyLower === KONAMI_SEQUENCE[konamiPosRef.current]) {
        konamiPosRef.current += 1;
        if (konamiPosRef.current === KONAMI_SEQUENCE.length) {
          konamiPosRef.current = 0;
          setTerminalNote(
            "↑↑↓↓←→←→BA unlocked! Try 'go test ./...' or 'sudo hire karan'.",
          );
          setIsTerminalOpen(true);
        }
      } else {
        konamiPosRef.current = keyLower === KONAMI_SEQUENCE[0] ? 1 : 0;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPaletteOpen, isTerminalOpen, isThemeOpen, activeSystemId]);

  const isCurrentlyDark =
    effectiveMode === 'dark' || (effectiveMode === 'system' && prefersDarkSystem);

  const currentYear = new Date().getFullYear();

  return (
    <>
      <VStack data-print-hide="" width="100%">
        <Text as="p" role="status" aria-live="polite" data-sr-only="">
          {routeAnnouncement}
        </Text>

        <AppShell
          height="auto"
          variant="surface"
          topNav={
            <TopNav
              label="Primary navigation"
              heading={
                <TopNavHeading
                  logo={
                    <Avatar
                      name={PROFILE.name}
                      size="sm"
                      shape="rounded"
                      tooltip={false}
                    />
                  }
                  heading={PROFILE.name}
                  headingHref="#overview"
                />
              }
              centerContent={
                <HStack gap={1} vAlign="center">
                  <TopNavItem
                    label="Overview"
                    href="#overview"
                    isSelected={route === 'overview'}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('overview');
                    }}
                  />
                  <TopNavItem
                    label="Experience"
                    href="#experience"
                    isSelected={route === 'experience'}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('experience');
                    }}
                  />
                  <TopNavItem
                    label="Contact"
                    href="#contact"
                    isSelected={route === 'contact'}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('contact');
                    }}
                  />
                </HStack>
              }
              endContent={
                <HStack gap={1} vAlign="center">
                  <IconButton
                    label="Open interactive terminal"
                    icon={<Icon icon={Terminal} size="sm" />}
                    variant="ghost"
                    size="md"
                    tooltip="Interactive Terminal"
                    onClick={() => {
                      setIsPaletteOpen(false);
                      setIsThemeOpen(false);
                      setActiveSystemId(null);
                      setIsTerminalOpen(true);
                    }}
                  />
                  <IconButton
                    label="Open quick jump command palette"
                    icon={<Icon icon="search" size="sm" />}
                    variant="ghost"
                    size="md"
                    tooltip="Quick Jump (⌘K)"
                    onClick={() => {
                      setIsTerminalOpen(false);
                      setIsThemeOpen(false);
                      setActiveSystemId(null);
                      setIsPaletteOpen(true);
                    }}
                  />
                  <IconButton
                    label={isCurrentlyDark ? 'Switch to light mode' : 'Switch to dark mode'}
                    icon={<Icon icon={isCurrentlyDark ? Sun : Moon} size="sm" />}
                    variant="ghost"
                    size="md"
                    tooltip={isCurrentlyDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                    onClick={handleToggleLightDark}
                  />
                </HStack>
              }
            />
          }
          mobileNav={{
            isOpen: isMobileNavOpen,
            onOpenChange: setIsMobileNavOpen,
            breakpoint: 'md',
            content: (
              <MobileNav
                isOpen={isMobileNavOpen}
                onOpenChange={setIsMobileNavOpen}
                label="Resume navigation"
                header={
                  <HStack gap={2} vAlign="center">
                    <Avatar name={PROFILE.name} size="sm" shape="rounded" tooltip={false} />
                    <VStack gap={0}>
                      <Text type="label" weight="semibold">
                        {PROFILE.name}
                      </Text>
                      <Text type="supporting" color="secondary">
                        Backend &amp; AWS Cloud
                      </Text>
                    </VStack>
                  </HStack>
                }
              >
                <VStack gap={4} padding={2}>
                  <VStack gap={1}>
                    <Text type="supporting" color="secondary" weight="semibold">
                      RESUME
                    </Text>
                    <List density="spacious" edge="flush">
                      <ListItem
                        label="Overview"
                        startContent={<Icon icon={Home} size="sm" />}
                        isSelected={route === 'overview'}
                        onClick={() => navigate('overview')}
                      />
                      <ListItem
                        label="Experience"
                        startContent={<Icon icon={Briefcase} size="sm" />}
                        isSelected={route === 'experience'}
                        onClick={() => navigate('experience')}
                      />
                      <ListItem
                        label="Contact & Summary"
                        startContent={<Icon icon={Mail} size="sm" />}
                        isSelected={route === 'contact'}
                        onClick={() => navigate('contact')}
                      />
                    </List>
                  </VStack>

                  <Divider />

                  <VStack gap={1}>
                    <Text type="supporting" color="secondary" weight="semibold">
                      ACTIONS &amp; TOOLS
                    </Text>
                    <List density="spacious" edge="flush">
                      <ListItem
                        label="Download Resume PDF"
                        startContent={<Icon icon={Download} size="sm" />}
                        onClick={() => {
                          setIsMobileNavOpen(false);
                          handleDownloadResume();
                        }}
                      />
                      <ListItem
                        label="Appearance"
                        startContent={<Icon icon={Palette} size="sm" />}
                        onClick={() => {
                          setIsMobileNavOpen(false);
                          setIsThemeOpen(true);
                        }}
                      />
                      <ListItem
                        label="Interactive Terminal"
                        startContent={<Icon icon={Terminal} size="sm" />}
                        onClick={() => {
                          setIsMobileNavOpen(false);
                          setIsTerminalOpen(true);
                        }}
                      />
                      <ListItem
                        label="Print Resume"
                        startContent={<Icon icon={Printer} size="sm" />}
                        onClick={() => {
                          setIsMobileNavOpen(false);
                          window.print();
                        }}
                      />
                    </List>
                  </VStack>
                </VStack>
              </MobileNav>
            ),
          }}
        >
          <VStack width="100%" hAlign="center" paddingInline={4} paddingBlock={8}>
            <Section variant="transparent" maxWidth={960} width="100%" padding={0}>
              <Suspense
                fallback={
                  <VStack paddingBlock={8}>
                    <Text type="supporting" color="secondary">
                      Loading section…
                    </Text>
                  </VStack>
                }
              >
                {route === 'overview' && (
                  <OverviewPage
                    istTime={istTime}
                    activeSkillKey={activeSkill?.key ?? null}
                    onSelectSkill={handleSelectSkill}
                    onOpenSystem={setActiveSystemId}
                    onOpenTerminal={() => {
                      setIsPaletteOpen(false);
                      setIsThemeOpen(false);
                      setActiveSystemId(null);
                      setIsTerminalOpen(true);
                    }}
                    onNavigate={navigate}
                    onCopyEmail={handleCopyEmail}
                    onDownloadResume={handleDownloadResume}
                  />
                )}

                {route === 'experience' && (
                  <ExperiencePage
                    activeSkill={activeSkill}
                    onClearSkill={() => setActiveSkill(null)}
                    onOpenSystem={setActiveSystemId}
                    onNavigate={navigate}
                  />
                )}

                {route === 'contact' && (
                  <ContactPage
                    istTime={istTime}
                    onCopyEmail={handleCopyEmail}
                    onCopySummary={handleCopySummary}
                    onDownloadResume={handleDownloadResume}
                  />
                )}
              </Suspense>
            </Section>
          </VStack>
        </AppShell>

        {/* Top-level contentinfo footer landmark outside role="main" */}
        <VStack
          as="footer"
          data-footer-surface=""
          width="100%"
          hAlign="center"
          paddingInline={4}
          paddingBlockEnd={8}
        >
          <Section variant="transparent" maxWidth={960} width="100%" padding={0}>
            <VStack gap={4} width="100%">
              <Divider />
              <HStack hAlign="between" vAlign="center" wrap="wrap" gap={3}>
                <Text type="supporting" color="secondary">
                  © {currentYear} {PROFILE.name} · Ahmedabad, India · UI powered by{' '}
                  <Link
                    href="https://astryx.atmeta.com/"
                    isExternalLink
                    type="supporting"
                  >
                    Astryx
                  </Link>
                </Text>

                <HStack gap={1.5} vAlign="center" wrap="wrap">
                  <Button
                    label="Appearance"
                    variant="ghost"
                    size="sm"
                    icon={<Icon icon={Palette} size="sm" />}
                    onClick={() => setIsThemeOpen(true)}
                  />
                  <Button
                    label="Terminal"
                    variant="ghost"
                    size="sm"
                    icon={<Icon icon={Terminal} size="sm" />}
                    onClick={() => setIsTerminalOpen(true)}
                  />
                  <Button
                    label="Source"
                    variant="ghost"
                    size="sm"
                    href={PROFILE.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    endContent={<Icon icon="externalLink" size="sm" />}
                  />
                  <Button
                    label="Contact"
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate('contact')}
                  />
                  <Button
                    label="Print"
                    variant="ghost"
                    size="sm"
                    icon={<Icon icon={Printer} size="sm" />}
                    onClick={() => window.print()}
                  />
                </HStack>
              </HStack>
            </VStack>
          </Section>
        </VStack>

        <Suspense fallback={null}>
          {activeSystemId !== null && (
            <SystemWalkthroughDialog
              systemId={activeSystemId}
              onSelectSystem={setActiveSystemId}
              onClose={() => setActiveSystemId(null)}
            />
          )}

          {isThemeOpen && (
            <ThemeStudioDialog
              isOpen={isThemeOpen}
              onOpenChange={setIsThemeOpen}
              themeSlug={themeSlug}
              colorMode={colorMode}
              onSelectTheme={handleSelectTheme}
              onSelectMode={(next) => {
                onSelectMode(next);
                notify(`Color mode: ${next}`);
              }}
            />
          )}

          {isTerminalOpen && (
            <TerminalDialog
              isOpen={isTerminalOpen}
              onOpenChange={setIsTerminalOpen}
              initialAnnouncement={terminalNote}
              onClearAnnouncement={handleClearTerminalNote}
              onSwitchTheme={handleSelectTheme}
              onNavigate={(r) => navigate(r)}
              onNotify={notify}
            />
          )}

          {isPaletteOpen && (
            <QuickJumpPalette
              isOpen={isPaletteOpen}
              onOpenChange={setIsPaletteOpen}
              onNavigate={navigate}
              onOpenSystem={setActiveSystemId}
              onOpenTerminal={() => setIsTerminalOpen(true)}
              onOpenThemeStudio={() => setIsThemeOpen(true)}
              onSelectTheme={handleSelectTheme}
              onCopyEmail={handleCopyEmail}
              onCopySummary={handleCopySummary}
              onDownloadResume={handleDownloadResume}
              onPrint={() => window.print()}
            />
          )}
        </Suspense>
      </VStack>

      <PrintResume />
    </>
  );
}

export function App() {
  const [themeSlug, setThemeSlug] = useState<ThemeSlug>(getInitialTheme);
  const [colorMode, setColorMode] = useState<ColorMode>(getInitialMode);
  const [prefersDarkSystem, setPrefersDarkSystem] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false,
  );

  const effectiveMode: 'light' | 'dark' | 'system' =
    themeModes[themeSlug] ?? colorMode;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setPrefersDarkSystem(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    safeStorageSet('ks-astryx-theme', themeSlug);
  }, [themeSlug]);

  useEffect(() => {
    safeStorageSet('ks-astryx-mode', colorMode);
  }, [colorMode]);

  useLayoutEffect(() => {
    const root = document.documentElement;
    if (effectiveMode === 'system') {
      root.removeAttribute('data-theme');
      root.style.colorScheme = 'light dark';
    } else {
      root.setAttribute('data-theme', effectiveMode);
      root.style.colorScheme = effectiveMode;
    }

    const resolvedDark =
      effectiveMode === 'dark' || (effectiveMode === 'system' && prefersDarkSystem);
    const meta = document.getElementById('meta-theme-color');
    if (meta) {
      const themeHex =
        themeSlug === 'stone'
          ? resolvedDark
            ? '#1c1917'
            : '#fafaf9'
          : resolvedDark
            ? '#141414'
            : '#f5f5f5';
      meta.setAttribute('content', themeHex);
    }
  }, [effectiveMode, themeSlug, prefersDarkSystem]);

  return (
    <Theme theme={themes[themeSlug]} mode={effectiveMode}>
      <VStack data-print-hide="">
        <ToastViewport />
      </VStack>
      <ResumeShell
        themeSlug={themeSlug}
        colorMode={colorMode}
        effectiveMode={effectiveMode}
        prefersDarkSystem={prefersDarkSystem}
        onSelectTheme={setThemeSlug}
        onSelectMode={setColorMode}
      />
    </Theme>
  );
}

export default App;
