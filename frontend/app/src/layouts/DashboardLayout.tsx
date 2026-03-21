import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  BookOpen,
  Calendar,
  BarChart3,
  MessageSquare,
  Layers,
  Target,
  Network,
  Settings,
  CreditCard,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  HelpCircle,
  ArrowRight,
} from 'lucide-react';

const DashboardLayout = () => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isHelpBotOpen, setIsHelpBotOpen] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Get user initials for avatar
  const userInitials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  const mainNavItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: BookOpen, label: 'Courses', path: '/dashboard/courses' },
    { icon: Calendar, label: 'Calendar', path: '/dashboard/calendar' },
    { icon: BarChart3, label: 'Analytics', path: '/dashboard/analytics' },
  ];

  const aiNavItems = [
    { icon: MessageSquare, label: 'AI Chat', path: '/dashboard/ai-chat' },
    { icon: Layers, label: 'Flashcards', path: '/dashboard/flashcards' },
    { icon: Target, label: 'Quiz', path: '/dashboard/quiz' },
    { icon: Network, label: 'Mind Map', path: '/dashboard/mindmap' },
  ];

  const accountNavItems = [
    { icon: Settings, label: 'Settings', path: '/dashboard/settings' },
    { icon: CreditCard, label: 'Pricing', path: '/dashboard/pricing' },
  ];

  const NavItem = ({ item }: { item: { icon: typeof LayoutDashboard; label: string; path: string } }) => (
    <NavLink
      to={item.path}
      end={item.path === '/dashboard'}
      className={({ isActive }) =>
        `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group relative ${isActive
          ? 'bg-[rgba(244,178,58,0.15)] text-[#F4B23A]'
          : 'text-[rgba(246,247,251,0.7)] hover:bg-[rgba(246,247,251,0.08)] hover:text-[#F6F7FB]'
        }`
      }
    >
      {({ isActive }) => (
        <>
          {/* Active indicator */}
          {isActive && (
            <motion.div
              layoutId="activeNavIndicator"
              className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-[#F4B23A] rounded-r-full"
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            />
          )}
          <item.icon className={`w-5 h-5 flex-shrink-0 transition-transform duration-300 group-hover:scale-110 ${isSidebarCollapsed ? 'mx-auto' : ''}`} />
          {!isSidebarCollapsed && <span className="font-medium text-sm">{item.label}</span>}
        </>
      )}
    </NavLink>
  );

  return (
    <div className="min-h-screen bg-[#2B3C43] flex">
      {/* Mobile menu overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        style={{ width: isSidebarCollapsed ? 80 : 280 }}
        className={`fixed lg:static inset-y-0 left-0 z-50 bg-[#243238] border-r border-[rgba(246,247,251,0.08)] flex flex-col transition-all duration-300 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
      >
        {/* Logo area */}
        <div className="p-4 flex items-center justify-between">
          <NavLink to="/dashboard" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F4B23A] flex items-center justify-center flex-shrink-0">
              <span className="text-[#2B3C43] font-bold text-xl font-display">G</span>
            </div>
            {!isSidebarCollapsed && (
              <span className="text-[#F6F7FB] font-bold text-xl font-display">Gradia</span>
            )}
          </NavLink>

          {/* Collapse toggle (desktop only) */}
          <button
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:flex w-8 h-8 rounded-lg bg-[rgba(246,247,251,0.08)] items-center justify-center text-[rgba(246,247,251,0.75)] hover:bg-[rgba(246,247,251,0.12)] hover:text-[#F6F7FB] transition-colors"
          >
            {isSidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>

          {/* Close button (mobile only) */}
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="lg:hidden p-2 text-[rgba(246,247,251,0.6)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
          {/* Main section */}
          <div>
            {!isSidebarCollapsed && (
              <span className="px-4 text-xs font-medium text-[rgba(246,247,251,0.65)] uppercase tracking-wider mb-2 block">
                Main
              </span>
            )}
            <div className="space-y-1">
              {mainNavItems.map((item) => (
                <NavItem key={item.path} item={item} />
              ))}
            </div>
          </div>

          {/* AI Study Lab section */}
          <div>
            {!isSidebarCollapsed && (
              <span className="px-4 text-xs font-medium text-[rgba(246,247,251,0.65)] uppercase tracking-wider mb-2 block">
                AI Study Lab
              </span>
            )}
            <div className="space-y-1">
              {aiNavItems.map((item) => (
                <NavItem key={item.path} item={item} />
              ))}
            </div>
          </div>

          {/* Account section */}
          <div>
            {!isSidebarCollapsed && (
              <span className="px-4 text-xs font-medium text-[rgba(246,247,251,0.65)] uppercase tracking-wider mb-2 block">
                Account
              </span>
            )}
            <div className="space-y-1">
              {accountNavItems.map((item) => (
                <NavItem key={item.path} item={item} />
              ))}
            </div>
          </div>
        </div>

        {/* User profile */}
        <div className="p-4 border-t border-[rgba(246,247,251,0.08)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#7FA1B5] flex items-center justify-center flex-shrink-0">
              <span className="text-[#F6F7FB] font-semibold">{userInitials}</span>
            </div>
            {!isSidebarCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-[#F6F7FB] font-medium text-sm truncate">{user?.name || 'User'}</p>
                <p className="text-[rgba(246,247,251,0.75)] text-xs truncate">{user?.email || ''}</p>
              </div>
            )}
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg text-[rgba(246,247,251,0.75)] hover:bg-[rgba(246,247,251,0.08)] hover:text-[#F6F7FB] transition-colors"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile header */}
        <header className="lg:hidden flex items-center justify-between p-4 border-b border-[rgba(246,247,251,0.08)]">
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="p-2 text-[#F6F7FB]"
          >
            <Menu className="w-6 h-6" />
          </button>
          <span className="text-[#F6F7FB] font-semibold">Gradia</span>
          <div className="w-10" />
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <Outlet />
        </main>
      </div>

      {/* Floating Help Bot */}
      <div className="fixed bottom-6 right-6 z-50">
        <AnimatePresence>
          {isHelpBotOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="absolute bottom-16 right-0 w-80 bg-[#243238] rounded-2xl border border-[rgba(246,247,251,0.1)] shadow-2xl overflow-hidden"
            >
              {/* Chat header */}
              <div className="p-4 bg-[rgba(244,178,58,0.15)] border-b border-[rgba(246,247,251,0.08)]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#F4B23A] flex items-center justify-center">
                    <HelpCircle className="w-5 h-5 text-[#2B3C43]" />
                  </div>
                  <div>
                    <p className="text-[#F6F7FB] font-semibold text-sm">Gradia Help</p>
                    <p className="text-[rgba(246,247,251,0.75)] text-xs">Ask me anything</p>
                  </div>
                </div>
              </div>

              {/* Chat messages */}
              <div className="p-4 h-64 overflow-y-auto space-y-3">
                <div className="flex gap-2">
                  <div className="bg-[rgba(246,247,251,0.1)] rounded-2xl rounded-tl-sm px-3 py-2 max-w-[80%]">
                    <p className="text-[#F6F7FB] text-sm">Hi! How can I help you today?</p>
                  </div>
                </div>
              </div>

              {/* Chat input */}
              <div className="p-4 border-t border-[rgba(246,247,251,0.08)]">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-2 rounded-xl bg-[rgba(246,247,251,0.05)] border border-[rgba(246,247,251,0.1)] text-[#F6F7FB] text-sm placeholder:text-[rgba(246,247,251,0.5)] focus:outline-none focus:border-[#F4B23A]"
                  />
                  <button aria-label="Send help message" className="p-2 rounded-xl bg-[#F4B23A] text-[#2B3C43]">
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Toggle button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsHelpBotOpen(!isHelpBotOpen)}
          aria-label={isHelpBotOpen ? 'Close help assistant' : 'Open help assistant'}
          className="w-14 h-14 rounded-full bg-[#F4B23A] text-[#2B3C43] shadow-lg flex items-center justify-center"
        >
          <HelpCircle className="w-6 h-6" />
        </motion.button>
      </div>
    </div>
  );
};

export default DashboardLayout;
