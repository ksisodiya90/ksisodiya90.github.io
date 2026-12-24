import { useCallback, useEffect, useRef, useState } from 'react';
import { AppShell } from '@astryxdesign/core/AppShell';
import { Avatar } from '@astryxdesign/core/Avatar';
import { Button } from '@astryxdesign/core/Button';
import { Divider } from '@astryxdesign/core/Divider';
import { HStack } from '@astryxdesign/core/HStack';
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Link } from '@astryxdesign/core/Link';
import { MobileNav } from '@astryxdesign/core/MobileNav';
import { Section } from '@astryxdesign/core/Section';
import { SideNavItem, SideNavSection } from '@astryxdesign/core/SideNav';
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
import { ContactPage } from './components/ContactPage';
import { ExperiencePage } from './components/ExperiencePage';
import { OverviewPage } from './components/OverviewPage';
import { QuickJumpPalette } from './components/QuickJumpPalette';
import { SystemWalkthroughDialog } from './components/SystemWalkthroughDialog';
import { TerminalDialog } from './components/TerminalDialog';
import { ThemeStudioDialog, type ColorMode } from './components/ThemeStudioDialog';
import {
  ASTRYX_THEME_CATALOG,
  PROFILE,
  QUICK_SUMMARY,
  type PageRoute,
  type SystemId,
} from './data/resumeData';
import {
  copyToClipboard,
  formatIstTime,
  safeStorageGet,
  safeStorageSet,
} from './utils/helpers';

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

const BRAND_NOTES = [
  'Built with React 19 & Meta Astryx Design System',
  'Tip: press ` anytime for the interactive CLI',
  'Go + AWS Serverless · Zero DynamoDB migrations',
  'One more tap for a surprise...',
];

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

interface ResumeShellProps {
  themeSlug: ThemeSlug;
  colorMode: ColorMode;
  effectiveMode: 'light' | 'dark' | 'system';
  onSelectTheme: (slug: ThemeSlug) => void;
  onSelectMode: (mode: ColorMode) => void;
}

function ResumeShell({
  themeSlug,
  colorMode,
  effectiveMode,
  onSelectTheme,
  onSelectMode,
}: ResumeShellProps) {
  const showToast = useToast();

  const [route, setRoute] = useState<PageRoute>(() =>
    parseHashRoute(window.location.hash).route,
  );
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
  const brandTapCountRef = useRef(0);
  const brandTapTimerRef = useRef<number | null>(null);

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
    setRoute(nextRoute);
    setIsMobileNavOpen(false);
    const targetHash = `#${sectionAnchor ?? nextRoute}`;
    if (window.location.hash !== targetHash) {
      try {
        window.history.pushState(null, '', targetHash);
      } catch {
        window.location.hash = targetHash;
      }
    }
    if (sectionAnchor) {
      window.requestAnimationFrame(() => {
        const el = document.getElementById(sectionAnchor);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  useEffect(() => {
    const onHash = () => {
      const parsed = parseHashRoute(window.location.hash);
      setRoute(parsed.route);
      if (parsed.anchor) {
        window.requestAnimationFrame(() => {
          const el = document.getElementById(parsed.anchor!);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
    };
    window.addEventListener('hashchange', onHash);
    window.addEventListener('popstate', onHash);
    return () => {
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
    const ok = await copyToClipboard(QUICK_SUMMARY);
    notify(
      ok
        ? 'Quick summary copied to clipboard'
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
  }, []);

  const handleSelectTheme = useCallback(
    (slug: ThemeSlug) => {
      onSelectTheme(slug);
      const meta = ASTRYX_THEME_CATALOG.find((t) => t.slug === slug);
      notify(`Astryx theme: ${meta ? meta.name : slug}`);
    },
    [onSelectTheme, notify],
  );

  const handleToggleLightDark = useCallback(() => {
    if (themeSlug === 'gothic') {
      notify('Gothic is dark-only — open Theme Studio (T) to pick a light theme');
      return;
    }
    const prefersDark =
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    const currentlyDark =
      effectiveMode === 'dark' || (effectiveMode === 'system' && prefersDark);
    const next: ColorMode = currentlyDark ? 'light' : 'dark';
    onSelectMode(next);
    notify(`Mode: ${next === 'dark' ? 'Dark' : 'Light'}`);
  }, [themeSlug, effectiveMode, onSelectMode, notify]);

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

  const handleBrandTap = () => {
    brandTapCountRef.current += 1;
    if (brandTapTimerRef.current) {
      window.clearTimeout(brandTapTimerRef.current);
    }
    brandTapTimerRef.current = window.setTimeout(() => {
      brandTapCountRef.current = 0;
    }, 2200);
    if (brandTapCountRef.current >= 2 && brandTapCountRef.current <= 5) {
      if (brandTapCountRef.current === 5) {
        brandTapCountRef.current = 0;
        notify('Achievement unlocked: Curious Recruiter!');
      } else {
        notify(BRAND_NOTES[brandTapCountRef.current - 2]);
      }
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const keyLower = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (keyLower === KONAMI_SEQUENCE[konamiPosRef.current]) {
        konamiPosRef.current += 1;
        if (konamiPosRef.current === KONAMI_SEQUENCE.length) {
          konamiPosRef.current = 0;
          setTerminalNote(
            "↑↑↓↓←→←→BA unlocked! Try 'go test ./...' or 'sudo hire karan'.",
          );
          setIsTerminalOpen(true);
          return;
        }
      } else {
        konamiPosRef.current = keyLower === KONAMI_SEQUENCE[0] ? 1 : 0;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsPaletteOpen((prev) => !prev);
        return;
      }

      const anyDialogOpen =
        isPaletteOpen || isTerminalOpen || isThemeOpen || activeSystemId !== null;
      const tag = document.activeElement ? document.activeElement.tagName : '';
      if (
        anyDialogOpen ||
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      ) {
        return;
      }

      if (e.key === '1') navigate('overview');
      else if (e.key === '2') navigate('experience');
      else if (e.key === '3') navigate('contact');
      else if (e.key === '`') {
        e.preventDefault();
        setIsTerminalOpen(true);
      } else if (e.key.toLowerCase() === 't') {
        setIsThemeOpen(true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPaletteOpen, isTerminalOpen, isThemeOpen, activeSystemId, navigate]);

  const prefersDarkSystem =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isCurrentlyDark =
    effectiveMode === 'dark' || (effectiveMode === 'system' && prefersDarkSystem);

  const currentYear = new Date().getFullYear();

  return (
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
                  onClick={handleBrandTap}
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
                label="Open interactive developer terminal"
                icon={<Icon icon={Terminal} size="sm" />}
                variant="ghost"
                size="sm"
                tooltip="Interactive Terminal (`)"
                onClick={() => setIsTerminalOpen(true)}
              />
              <IconButton
                label="Open quick jump command palette"
                icon={<Icon icon="search" size="sm" />}
                variant="ghost"
                size="sm"
                tooltip="Quick Jump (⌘K)"
                onClick={() => setIsPaletteOpen(true)}
              />
              <IconButton
                label={isCurrentlyDark ? 'Switch to light mode' : 'Switch to dark mode'}
                icon={<Icon icon={isCurrentlyDark ? Sun : Moon} size="sm" />}
                variant="ghost"
                size="sm"
                tooltip={isCurrentlyDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                onClick={handleToggleLightDark}
              />
              <IconButton
                label="Open Astryx Theme Studio"
                icon={<Icon icon={Palette} size="sm" />}
                variant="ghost"
                size="sm"
                tooltip="Astryx Theme Studio (T)"
                onClick={() => setIsThemeOpen(true)}
              />
            </HStack>
          }
        />
      }
      mobileNav={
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
          <SideNavSection title="Resume">
            <SideNavItem
              label="Overview"
              icon={Home}
              isSelected={route === 'overview'}
              onClick={() => navigate('overview')}
            />
            <SideNavItem
              label="Experience"
              icon={Briefcase}
              isSelected={route === 'experience'}
              onClick={() => navigate('experience')}
            />
            <SideNavItem
              label="Contact & Summary"
              icon={Mail}
              isSelected={route === 'contact'}
              onClick={() => navigate('contact')}
            />
          </SideNavSection>

          <SideNavSection title="Tools">
            <SideNavItem
              label="Interactive Terminal"
              icon={Terminal}
              onClick={() => {
                setIsMobileNavOpen(false);
                setIsTerminalOpen(true);
              }}
            />
            <SideNavItem
              label="Astryx Theme Studio"
              icon={Palette}
              onClick={() => {
                setIsMobileNavOpen(false);
                setIsThemeOpen(true);
              }}
            />
            <SideNavItem
              label="Download PDF"
              icon={Download}
              onClick={() => {
                setIsMobileNavOpen(false);
                handleDownloadResume();
              }}
            />
          </SideNavSection>
        </MobileNav>
      }
    >
      <VStack width="100%" hAlign="center" paddingInline={4} paddingBlock={8}>
        <Section variant="transparent" maxWidth={960} width="100%" padding={0}>
          <VStack gap={8} width="100%">
            {route === 'overview' && (
              <OverviewPage
                istTime={istTime}
                activeSkillKey={activeSkill?.key ?? null}
                onSelectSkill={handleSelectSkill}
                onOpenSystem={setActiveSystemId}
                onNavigate={navigate}
                onCopyEmail={handleCopyEmail}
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
              />
            )}

            <Divider />

            {/* Persistent Footer */}
            <HStack
              as="footer"
              hAlign="between"
              vAlign="center"
              wrap="wrap"
              gap={3}
              paddingBlockEnd={4}
            >
              <Text type="supporting" color="secondary">
                © {currentYear} {PROFILE.name} · Ahmedabad, India · Built with{' '}
                <Link
                  href="https://astryx.atmeta.com/"
                  isExternalLink
                  type="supporting"
                >
                  Astryx
                </Link>
              </Text>

              <HStack gap={2} vAlign="center" wrap="wrap">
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

      <SystemWalkthroughDialog
        systemId={activeSystemId}
        onSelectSystem={setActiveSystemId}
        onClose={() => setActiveSystemId(null)}
      />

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

      <TerminalDialog
        isOpen={isTerminalOpen}
        onOpenChange={setIsTerminalOpen}
        initialAnnouncement={terminalNote}
        onClearAnnouncement={() => setTerminalNote(null)}
        onSwitchTheme={handleSelectTheme}
        onNavigate={(r) => navigate(r)}
        onNotify={notify}
      />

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
    </AppShell>
  );
}

export function App() {
  const [themeSlug, setThemeSlug] = useState<ThemeSlug>(getInitialTheme);
  const [colorMode, setColorMode] = useState<ColorMode>(getInitialMode);

  const effectiveMode: 'light' | 'dark' | 'system' =
    themeModes[themeSlug] ?? colorMode;

  useEffect(() => {
    safeStorageSet('ks-astryx-theme', themeSlug);
  }, [themeSlug]);

  useEffect(() => {
    safeStorageSet('ks-astryx-mode', colorMode);
  }, [colorMode]);

  useEffect(() => {
    const root = document.documentElement;
    if (effectiveMode === 'system') {
      root.removeAttribute('data-theme');
      root.style.colorScheme = 'light dark';
    } else {
      root.setAttribute('data-theme', effectiveMode);
      root.style.colorScheme = effectiveMode;
    }
  }, [effectiveMode]);

  return (
    <Theme theme={themes[themeSlug]} mode={effectiveMode}>
      <ToastViewport />
      <ResumeShell
        themeSlug={themeSlug}
        colorMode={colorMode}
        effectiveMode={effectiveMode}
        onSelectTheme={setThemeSlug}
        onSelectMode={setColorMode}
      />
    </Theme>
  );
}

export default App;
