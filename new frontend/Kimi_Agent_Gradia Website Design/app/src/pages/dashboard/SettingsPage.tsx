import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Bell, Moon, Globe, Trash2, Save, Check } from 'lucide-react';

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const [profile, setProfile] = useState({
    name: 'John Doe',
    email: 'john@example.com',
    gender: 'male',
    timezone: 'UTC-5',
  });

  const [notifications, setNotifications] = useState({
    email: true,
    studyReminders: true,
    weeklyReports: true,
    newFeatures: false,
  });

  const [appearance, setAppearance] = useState({
    darkMode: true,
  });

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }, 1000);
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'account', label: 'Account', icon: Lock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance', label: 'Appearance', icon: Moon },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#F6F7FB]">Settings</h1>
        <p className="text-[rgba(246,247,251,0.6)]">Manage your account preferences</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Sidebar tabs */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="md:col-span-1 space-y-2"
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === tab.id
                  ? 'bg-[rgba(244,178,58,0.15)] text-[#F4B23A]'
                  : 'text-[rgba(246,247,251,0.7)] hover:bg-[rgba(246,247,251,0.05)] hover:text-[#F6F7FB]'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              <span className="font-medium">{tab.label}</span>
            </button>
          ))}
        </motion.div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:col-span-3"
        >
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="bg-[rgba(246,247,251,0.05)] backdrop-blur-sm rounded-2xl p-6 border border-[rgba(246,247,251,0.08)]">
              <h2 className="text-xl font-semibold text-[#F6F7FB] mb-6">Profile Information</h2>

              <div className="space-y-6">
                {/* Avatar */}
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-full bg-[#7FA1B5] flex items-center justify-center">
                    <span className="text-3xl font-bold text-[#F6F7FB]">JD</span>
                  </div>
                  <div>
                    <button className="px-4 py-2 rounded-lg bg-[rgba(246,247,251,0.08)] text-[#F6F7FB] text-sm hover:bg-[rgba(246,247,251,0.12)] transition-colors">
                      Change Avatar
                    </button>
                    <p className="text-xs text-[rgba(246,247,251,0.5)] mt-2">
                      JPG, PNG or GIF. Max 2MB.
                    </p>
                  </div>
                </div>

                {/* Name */}
                <div>
                  <label className="block text-sm text-[rgba(246,247,251,0.7)] mb-2">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[rgba(246,247,251,0.4)]" />
                    <input
                      type="text"
                      value={profile.name}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      className="w-full pl-12 pr-4 py-3 rounded-xl bg-[rgba(246,247,251,0.05)] border border-[rgba(246,247,251,0.1)] text-[#F6F7FB] focus:outline-none focus:border-[#F4B23A]"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm text-[rgba(246,247,251,0.7)] mb-2">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[rgba(246,247,251,0.4)]" />
                    <input
                      type="email"
                      value={profile.email}
                      disabled
                      className="w-full pl-12 pr-4 py-3 rounded-xl bg-[rgba(246,247,251,0.03)] border border-[rgba(246,247,251,0.08)] text-[rgba(246,247,251,0.5)] cursor-not-allowed"
                    />
                  </div>
                  <p className="text-xs text-[rgba(246,247,251,0.4)] mt-1">
                    Managed by Google
                  </p>
                </div>

                {/* Gender */}
                <div>
                  <label className="block text-sm text-[rgba(246,247,251,0.7)] mb-2">Gender</label>
                  <select
                    value={profile.gender}
                    onChange={(e) => setProfile({ ...profile, gender: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-[rgba(246,247,251,0.05)] border border-[rgba(246,247,251,0.1)] text-[#F6F7FB] focus:outline-none focus:border-[#F4B23A]"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                    <option value="prefer_not_to_say">Prefer not to say</option>
                  </select>
                </div>

                {/* Timezone */}
                <div>
                  <label className="block text-sm text-[rgba(246,247,251,0.7)] mb-2">Timezone</label>
                  <div className="relative">
                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[rgba(246,247,251,0.4)]" />
                    <select
                      value={profile.timezone}
                      onChange={(e) => setProfile({ ...profile, timezone: e.target.value })}
                      className="w-full pl-12 pr-4 py-3 rounded-xl bg-[rgba(246,247,251,0.05)] border border-[rgba(246,247,251,0.1)] text-[#F6F7FB] focus:outline-none focus:border-[#F4B23A] appearance-none"
                    >
                      <option value="UTC-8">Pacific Time (UTC-8)</option>
                      <option value="UTC-5">Eastern Time (UTC-5)</option>
                      <option value="UTC+0">GMT (UTC+0)</option>
                      <option value="UTC+1">Central European (UTC+1)</option>
                      <option value="UTC+5:30">India (UTC+5:30)</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Account Tab */}
          {activeTab === 'account' && (
            <div className="space-y-6">
              <div className="bg-[rgba(246,247,251,0.05)] backdrop-blur-sm rounded-2xl p-6 border border-[rgba(246,247,251,0.08)]">
                <h2 className="text-xl font-semibold text-[#F6F7FB] mb-6">Change Password</h2>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-[rgba(246,247,251,0.7)] mb-2">Current Password</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[rgba(246,247,251,0.4)]" />
                      <input
                        type="password"
                        placeholder="Enter current password"
                        className="w-full pl-12 pr-4 py-3 rounded-xl bg-[rgba(246,247,251,0.05)] border border-[rgba(246,247,251,0.1)] text-[#F6F7FB] placeholder:text-[rgba(246,247,251,0.3)] focus:outline-none focus:border-[#F4B23A]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-[rgba(246,247,251,0.7)] mb-2">New Password</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[rgba(246,247,251,0.4)]" />
                      <input
                        type="password"
                        placeholder="Enter new password"
                        className="w-full pl-12 pr-4 py-3 rounded-xl bg-[rgba(246,247,251,0.05)] border border-[rgba(246,247,251,0.1)] text-[#F6F7FB] placeholder:text-[rgba(246,247,251,0.3)] focus:outline-none focus:border-[#F4B23A]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-[rgba(246,247,251,0.7)] mb-2">Confirm New Password</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[rgba(246,247,251,0.4)]" />
                      <input
                        type="password"
                        placeholder="Confirm new password"
                        className="w-full pl-12 pr-4 py-3 rounded-xl bg-[rgba(246,247,251,0.05)] border border-[rgba(246,247,251,0.1)] text-[#F6F7FB] placeholder:text-[rgba(246,247,251,0.3)] focus:outline-none focus:border-[#F4B23A]"
                      />
                    </div>
                  </div>

                  <button className="px-6 py-3 bg-[rgba(246,247,251,0.08)] text-[#F6F7FB] rounded-xl font-medium hover:bg-[rgba(246,247,251,0.12)] transition-colors">
                    Update Password
                  </button>
                </div>
              </div>

              {/* Danger Zone */}
              <div className="bg-red-500/5 backdrop-blur-sm rounded-2xl p-6 border border-red-500/20">
                <h2 className="text-xl font-semibold text-red-400 mb-4">Danger Zone</h2>
                <p className="text-[rgba(246,247,251,0.6)] mb-4">
                  Once you delete your account, there is no going back. Please be certain.
                </p>
                <button className="px-6 py-3 bg-red-500/20 text-red-400 rounded-xl font-medium flex items-center gap-2 hover:bg-red-500/30 transition-colors">
                  <Trash2 className="w-5 h-5" />
                  Delete Account
                </button>
              </div>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="bg-[rgba(246,247,251,0.05)] backdrop-blur-sm rounded-2xl p-6 border border-[rgba(246,247,251,0.08)]">
              <h2 className="text-xl font-semibold text-[#F6F7FB] mb-6">Notification Preferences</h2>

              <div className="space-y-4">
                {[
                  { key: 'email', label: 'Email Notifications', description: 'Receive updates about your account via email' },
                  { key: 'studyReminders', label: 'Study Reminders', description: 'Get reminded about your scheduled study sessions' },
                  { key: 'weeklyReports', label: 'Weekly Reports', description: 'Receive your weekly progress summary' },
                  { key: 'newFeatures', label: 'New Features', description: 'Be the first to know about new Gradia features' },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between p-4 rounded-xl bg-[rgba(246,247,251,0.03)] border border-[rgba(246,247,251,0.05)]"
                  >
                    <div>
                      <p className="text-[#F6F7FB] font-medium">{item.label}</p>
                      <p className="text-sm text-[rgba(246,247,251,0.5)]">{item.description}</p>
                    </div>
                    <button
                      onClick={() => setNotifications({ ...notifications, [item.key]: !notifications[item.key as keyof typeof notifications] })}
                      className={`w-12 h-6 rounded-full transition-colors relative ${
                        notifications[item.key as keyof typeof notifications] ? 'bg-[#F4B23A]' : 'bg-[rgba(246,247,251,0.2)]'
                      }`}
                    >
                      <div
                        className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                          notifications[item.key as keyof typeof notifications] ? 'left-7' : 'left-1'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Appearance Tab */}
          {activeTab === 'appearance' && (
            <div className="bg-[rgba(246,247,251,0.05)] backdrop-blur-sm rounded-2xl p-6 border border-[rgba(246,247,251,0.08)]">
              <h2 className="text-xl font-semibold text-[#F6F7FB] mb-6">Appearance</h2>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl bg-[rgba(246,247,251,0.03)] border border-[rgba(246,247,251,0.05)]">
                  <div className="flex items-center gap-3">
                    <Moon className="w-5 h-5 text-[rgba(246,247,251,0.6)]" />
                    <div>
                      <p className="text-[#F6F7FB] font-medium">Dark Mode</p>
                      <p className="text-sm text-[rgba(246,247,251,0.5)]">Use dark theme throughout the app</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setAppearance({ ...appearance, darkMode: !appearance.darkMode })}
                    className={`w-12 h-6 rounded-full transition-colors relative ${
                      appearance.darkMode ? 'bg-[#F4B23A]' : 'bg-[rgba(246,247,251,0.2)]'
                    }`}
                  >
                    <div
                      className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                        appearance.darkMode ? 'left-7' : 'left-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Save button */}
          <div className="flex justify-end mt-6">
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="px-6 py-3 bg-[#F4B23A] text-[#2B3C43] font-semibold rounded-xl flex items-center gap-2 hover:bg-[#e5a335] transition-colors disabled:opacity-50"
            >
              {isSaving ? (
                <div className="w-5 h-5 border-2 border-[#2B3C43] border-t-transparent rounded-full animate-spin" />
              ) : showSuccess ? (
                <>
                  <Check className="w-5 h-5" />
                  Saved!
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default SettingsPage;
