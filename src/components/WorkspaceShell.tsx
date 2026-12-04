import { useState, type ReactNode } from 'react';
import type { User as FirebaseUser } from 'firebase/auth';
import {
  Bell,
  BookOpen,
  Bot,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Compass,
  FolderGit2,
  HardDrive,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Map,
  Menu,
  Pencil,
  Radar,
  RotateCcw,
  UserCircle2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type {
  SyncStatus,
  WorkspaceNotification,
  WorkspaceToast,
} from '../hooks/useCareerWorkspace';
import type { NavSection, StudentProfile } from '../types/career';

interface PersonaSummary {
  key: 'aarav' | 'maya' | 'marcus';
  label: string;
  subtitle: string;
  avatarUrl: string;
}

interface WorkspaceShellProps {
  activeSection: NavSection;
  profile: StudentProfile;
  personas: PersonaSummary[];
  notifications: WorkspaceNotification[];
  firebaseUser: FirebaseUser | null;
  authBusy: boolean;
  syncStatus: SyncStatus;
  toast: WorkspaceToast | null;
  onSelectSection: (section: NavSection) => void;
  onReturnToLanding: () => void;
  onOpenOnboarding: (mode: 'create' | 'edit') => void;
  onSwitchPersona: (key: 'aarav' | 'maya' | 'marcus') => void;
  onGoogleSignIn: () => Promise<void>;
  onGoogleSignOut: () => Promise<void>;
  onResetDemo: () => void;
  children: ReactNode;
}

const NAV_ITEMS: Array<{ id: NavSection; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'discover', label: 'Discover Careers', icon: Compass },
  { id: 'roadmap', label: 'My Roadmap', icon: Map },
  { id: 'learn', label: 'Learn & Upskill', icon: BookOpen },
  { id: 'projects', label: 'Project Studio', icon: FolderGit2 },
  { id: 'opportunities', label: 'Opportunity Radar', icon: Radar },
  { id: 'profile', label: 'Professional Profile', icon: UserCircle2 },
  { id: 'agent', label: 'AI Career Agent', icon: Bot },
];

/**
 * Responsive application shell rendering the collapsible sidebar, mobile drawer,
 * top header with alerts and persona/account switcher, main content area, and toast banner.
 */
export function WorkspaceShell({
  activeSection,
  profile,
  personas,
  notifications,
  firebaseUser,
  authBusy,
  syncStatus,
  toast,
  onSelectSection,
  onReturnToLanding,
  onOpenOnboarding,
  onSwitchPersona,
  onGoogleSignIn,
  onGoogleSignOut,
  onResetDemo,
  children,
}: WorkspaceShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const currentNavMeta = NAV_ITEMS.find((item) => item.id === activeSection) || NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-[#080D18] text-slate-100 command-canvas flex">
      {/* Desktop Collapsible Sidebar */}
      <aside
        aria-label="Workspace sidebar"
        className={`hidden lg:flex flex-col border-r border-white/[0.08] bg-[#0B111E] shrink-0 transition-all duration-200 sticky top-0 h-screen ${
          sidebarCollapsed ? 'w-[72px]' : 'w-[248px]'
        }`}
      >
        <div className="h-16 px-4 border-b border-white/[0.08] flex items-center justify-between gap-2">
          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => onSelectSection('overview')}
              className="text-base font-display font-bold tracking-tight text-white whitespace-nowrap truncate"
            >
              CareerOS
            </button>
          )}
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-2 text-slate-400 hover:text-white hover:bg-white/[0.06] rounded-lg transition-colors mx-auto lg:mx-0"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                title={sidebarCollapsed ? item.label : undefined}
                aria-current={active ? 'page' : undefined}
                aria-label={sidebarCollapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-xl transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#F27D63]/15 text-white font-semibold border border-[#F27D63]/35'
                    : 'text-slate-300 hover:text-white hover:bg-white/[0.05] border border-transparent'
                } ${sidebarCollapsed ? 'justify-center px-0' : ''}`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${active ? 'text-[#F27D63]' : 'text-slate-400'}`}
                />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/[0.08] space-y-2">
          {!sidebarCollapsed && (
            <div className="px-3 py-2 text-[11px] text-slate-400 flex items-center gap-2">
              {firebaseUser ? (
                <Cloud className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              ) : (
                <HardDrive className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              )}
              <span className="truncate">
                {firebaseUser
                  ? syncStatus === 'syncing'
                    ? 'Syncing Firestore...'
                    : syncStatus === 'sync_error'
                    ? 'Firestore Sync Issue'
                    : 'Cloud Firestore Synced'
                  : 'Guest · Stored Locally'}
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={onReturnToLanding}
            title="View Landing Page"
            aria-label="Return to CareerOS Landing Page"
            className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-300 hover:text-white hover:bg-white/[0.06] rounded-xl transition-colors whitespace-nowrap ${
              sidebarCollapsed ? 'justify-center px-0' : ''
            }`}
          >
            <Home className="w-3.5 h-3.5 shrink-0" />
            {!sidebarCollapsed && <span>Landing Page</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative w-72 max-w-[82vw] bg-[#0B111E] border-r border-white/[0.08] flex flex-col h-full z-10">
            <div className="h-16 px-5 border-b border-white/[0.08] flex items-center justify-between">
              <span className="text-base font-display font-bold text-white">CareerOS</span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation"
                className="p-2 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav
              className="flex-1 p-3 space-y-1 overflow-y-auto"
              aria-label="Mobile primary navigation"
            >
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => {
                      onSelectSection(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm rounded-xl transition-colors ${
                      active
                        ? 'bg-[#F27D63]/15 text-white font-semibold border border-[#F27D63]/35'
                        : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? 'text-[#F27D63]' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  onReturnToLanding();
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs text-slate-300 hover:text-white rounded-xl hover:bg-white/[0.05]"
              >
                <Home className="w-3.5 h-3.5" />
                Back to Landing Page
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 border-b border-white/[0.08] bg-[#080D18]/90 backdrop-blur-md px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 text-slate-300 hover:text-white hover:bg-white/[0.06] rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline">CareerOS</span>
              <span className="text-slate-600 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-display font-semibold text-white truncate">
                {currentNavMeta.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0 relative">
            {/* Notifications Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen((v) => !v);
                  setAccountMenuOpen(false);
                }}
                aria-label={`View career alerts (${notifications.length})`}
                aria-expanded={notificationsOpen}
                className="relative p-2.5 text-slate-300 hover:text-white bg-[#101726] border border-white/[0.08] hover:border-white/[0.18] rounded-xl transition-colors"
              >
                <Bell className="w-4 h-4" />
                {notifications.length > 0 && (
                  <span className="sr-only">{notifications.length} action alerts</span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-[#101726] border border-white/[0.12] rounded-2xl shadow-2xl overflow-hidden z-40">
                  <div className="px-4 py-3 border-b border-white/[0.08] flex items-center justify-between">
                    <span className="text-xs font-display font-semibold text-white">
                      Action Reminders ({notifications.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotificationsOpen(false)}
                      className="text-xs text-slate-300 hover:text-white"
                    >
                      Close
                    </button>
                  </div>
                  <div className="divide-y divide-white/[0.08] max-h-72 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-xs text-slate-400">
                        You are all caught up on your current career milestones.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            onSelectSection(n.section);
                            setNotificationsOpen(false);
                          }}
                          className="w-full text-left p-4 hover:bg-white/[0.05] transition-colors space-y-1"
                        >
                          <p className="text-xs font-medium text-white">{n.title}</p>
                          <p className="text-[11px] text-slate-400">{n.detail}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile & Account Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setAccountMenuOpen((v) => !v);
                  setNotificationsOpen(false);
                }}
                aria-label="Open student profile and account menu"
                aria-expanded={accountMenuOpen}
                className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 bg-[#101726] border border-white/[0.08] hover:border-white/[0.18] rounded-xl transition-colors"
              >
                <img
                  src={profile.avatarUrl}
                  alt={profile.name}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-lg object-cover border border-white/[0.1]"
                />
                <span className="hidden sm:inline text-xs font-medium text-slate-100 max-w-[120px] truncate">
                  {profile.name}
                </span>
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-[#101726] border border-white/[0.12] rounded-2xl shadow-2xl overflow-hidden z-40">
                  <div className="p-4 border-b border-white/[0.08] space-y-1">
                    <p className="text-sm font-display font-semibold text-white truncate">
                      {profile.name}
                    </p>
                    <p className="text-xs text-slate-300 truncate">
                      {profile.selectedCareer} · {profile.academicYear}
                    </p>
                    <p className="text-[11px] font-mono text-slate-400 pt-1">
                      {firebaseUser
                        ? `Cloud Firestore · ${firebaseUser.email}`
                        : 'Guest Mode · Saved in Browser'}
                    </p>
                  </div>

                  <div className="p-2 border-b border-white/[0.08] space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onOpenOnboarding('edit');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-200 hover:text-white hover:bg-white/[0.05] rounded-xl transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5 text-slate-400" />
                      Edit Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onOpenOnboarding('create');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-200 hover:text-white hover:bg-white/[0.05] rounded-xl transition-colors"
                    >
                      <UserPlus className="w-3.5 h-3.5 text-slate-400" />
                      New Student Onboarding
                    </button>
                  </div>

                  <div className="p-2 border-b border-white/[0.08] space-y-0.5">
                    <p className="px-3 py-1 text-[11px] font-medium text-slate-400 flex items-center gap-1.5">
                      <Users className="w-3 h-3" />
                      Try Another Student
                    </p>
                    {personas.map((p) => (
                      <button
                        key={p.key}
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          onSwitchPersona(p.key);
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 text-xs text-slate-200 hover:text-white hover:bg-white/[0.05] rounded-xl transition-colors"
                      >
                        <span className="truncate">{p.label}</span>
                        <span className="text-[11px] text-slate-400 shrink-0 ml-2">
                          {p.subtitle.split('·')[1]?.trim()}
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="p-2 space-y-0.5">
                    {firebaseUser ? (
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          void onGoogleSignOut();
                        }}
                        disabled={authBusy}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-200 hover:text-white hover:bg-white/[0.05] rounded-xl transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5 text-slate-400" />
                        Sign Out (Switch to Guest)
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          void onGoogleSignIn();
                        }}
                        disabled={authBusy}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[#F59B85] hover:text-white hover:bg-white/[0.05] rounded-xl transition-colors font-medium"
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        Sign in with Google (Cloud Sync)
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onResetDemo();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-rose-300 hover:text-rose-200 hover:bg-rose-500/10 rounded-xl transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset Demo
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
      </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 rounded-xl border text-xs font-medium shadow-xl ${
            toast.tone === 'error'
              ? 'bg-rose-950/95 border-rose-500/40 text-rose-100'
              : toast.tone === 'info'
              ? 'bg-[#101726]/95 border-white/[0.14] text-slate-100'
              : 'bg-[#101726]/95 border-[#F27D63]/50 text-white'
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}
