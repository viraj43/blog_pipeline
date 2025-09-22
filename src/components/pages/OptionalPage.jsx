import React, { useState } from 'react';
import { 
  IconStar, 
  IconSettings, 
  IconBell, 
  IconDownload, 
  IconUpload,
  IconCalendar,
  IconMail,
  IconFileText,
  IconDatabase
} from '@tabler/icons-react';

const OptionalPage = ({ user }) => {
  const [activeTab, setActiveTab] = useState('analytics');

  const tabs = [
    { id: 'analytics', label: 'Analytics', icon: IconChart },
    { id: 'notifications', label: 'Notifications', icon: IconBell },
    { id: 'reports', label: 'Reports', icon: IconFileText },
    { id: 'integrations', label: 'Integrations', icon: IconSettings },
    { id: 'calendar', label: 'Calendar', icon: IconCalendar },
    { id: 'backup', label: 'Backup', icon: IconDatabase }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'analytics':
        return <AnalyticsTab user={user} />;
      case 'notifications':
        return <NotificationsTab user={user} />;
      case 'reports':
        return <ReportsTab user={user} />;
      case 'integrations':
        return <IntegrationsTab user={user} />;
      case 'calendar':
        return <CalendarTab user={user} />;
      case 'backup':
        return <BackupTab user={user} />;
      default:
        return <AnalyticsTab user={user} />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Optional Features</h1>
        <p className="text-gray-600 dark:text-gray-300 mt-1">
          Advanced tools and features for enhanced productivity
        </p>
      </div>

      {/* Tabs */}
      <div className="border-b border-neutral-200 dark:border-neutral-700">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div>
        {renderTabContent()}
      </div>
    </div>
  );
};

// Analytics Tab Component
const AnalyticsTab = ({ user }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Blog Performance</h3>
            <IconChart className="h-6 w-6 text-blue-500" />
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-300">Total Views</span>
              <span className="text-sm font-medium">12,543</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-300">Avg. Read Time</span>
              <span className="text-sm font-medium">3m 42s</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-300">Engagement Rate</span>
              <span className="text-sm font-medium">68%</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Workflow Stats</h3>
            <IconSettings className="h-6 w-6 text-green-500" />
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-300">Avg. Completion</span>
              <span className="text-sm font-medium">5.2 days</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-300">Success Rate</span>
              <span className="text-sm font-medium">92%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-300">Bottlenecks</span>
              <span className="text-sm font-medium">Review Stage</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Team Productivity</h3>
            <IconStar className="h-6 w-6 text-purple-500" />
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-300">Active Writers</span>
              <span className="text-sm font-medium">8</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-300">Avg. Output</span>
              <span className="text-sm font-medium">3.2 blogs/week</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-300">Quality Score</span>
              <span className="text-sm font-medium">4.7/5</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Detailed Analytics</h3>
        <div className="h-64 bg-gray-100 dark:bg-neutral-700 rounded-lg flex items-center justify-center">
          <p className="text-gray-500 dark:text-gray-400">Analytics charts would go here</p>
        </div>
      </div>
    </div>
  );
};

// Notifications Tab Component
const NotificationsTab = ({ user }) => {
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    blogAssignments: true,
    deadlineReminders: true,
    reviewRequests: true,
    systemUpdates: false
  });

  const handleNotificationChange = (key) => {
    setNotifications(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Notification Preferences</h3>
        <div className="space-y-4">
          {Object.entries(notifications).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                </label>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Get notified about {key.toLowerCase().replace(/([A-Z])/g, ' $1')}
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={value}
                  onChange={() => handleNotificationChange(key)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
              </label>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Notifications</h3>
        <div className="space-y-3">
          <div className="flex items-start space-x-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <IconBell className="h-5 w-5 text-blue-500 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">New blog assigned</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">2 hours ago</p>
            </div>
          </div>
          <div className="flex items-start space-x-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
            <IconCalendar className="h-5 w-5 text-yellow-500 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">Deadline approaching</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">1 day ago</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Reports Tab Component
const ReportsTab = ({ user }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Generate Reports</h3>
          <div className="space-y-3">
            <button className="w-full text-left p-3 bg-gray-50 dark:bg-neutral-700 rounded-lg hover:bg-gray-100 dark:hover:bg-neutral-600 transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Monthly Blog Report</span>
                <IconDownload className="h-4 w-4" />
              </div>
            </button>
            <button className="w-full text-left p-3 bg-gray-50 dark:bg-neutral-700 rounded-lg hover:bg-gray-100 dark:hover:bg-neutral-600 transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Team Performance Report</span>
                <IconDownload className="h-4 w-4" />
              </div>
            </button>
            <button className="w-full text-left p-3 bg-gray-50 dark:bg-neutral-700 rounded-lg hover:bg-gray-100 dark:hover:bg-neutral-600 transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Workflow Analysis</span>
                <IconDownload className="h-4 w-4" />
              </div>
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Custom Report Builder</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Date Range
              </label>
              <select className="w-full border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 dark:bg-neutral-700 dark:text-white">
                <option>Last 7 days</option>
                <option>Last 30 days</option>
                <option>Last 3 months</option>
                <option>Custom range</option>
              </select>
            </div>
            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors">
              Generate Custom Report
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Integrations Tab Component
const IntegrationsTab = ({ user }) => {
  const integrations = [
    { name: 'Google Workspace', status: 'connected', icon: '📧' },
    { name: 'Slack', status: 'available', icon: '💬' },
    { name: 'Trello', status: 'available', icon: '📋' },
    { name: 'GitHub', status: 'available', icon: '🔧' },
    { name: 'Zapier', status: 'available', icon: '⚡' }
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Available Integrations</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {integrations.map((integration) => (
            <div key={integration.name} className="flex items-center justify-between p-4 border border-neutral-200 dark:border-neutral-700 rounded-lg">
              <div className="flex items-center space-x-3">
                <span className="text-2xl">{integration.icon}</span>
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white">{integration.name}</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {integration.status === 'connected' ? 'Connected' : 'Available to connect'}
                  </p>
                </div>
              </div>
              <button
                className={`px-3 py-1 rounded text-sm font-medium ${
                  integration.status === 'connected'
                    ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
                    : 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300'
                }`}
              >
                {integration.status === 'connected' ? 'Connected' : 'Connect'}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">API Configuration</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              API Endpoint
            </label>
            <input
              type="text"
              value="https://api.blogpipeline.com/v1"
              readOnly
              className="w-full border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 bg-gray-50 dark:bg-neutral-700 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              API Key
            </label>
            <div className="flex space-x-2">
              <input
                type="password"
                value="••••••••••••••••"
                readOnly
                className="flex-1 border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 bg-gray-50 dark:bg-neutral-700 dark:text-white"
              />
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                Regenerate
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Calendar Tab Component
const CalendarTab = ({ user }) => {
  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Editorial Calendar</h3>
        <div className="h-96 bg-gray-100 dark:bg-neutral-700 rounded-lg flex items-center justify-center">
          <div className="text-center">
            <IconCalendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">Calendar integration would go here</p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
              View deadlines, assignments, and publishing schedule
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Upcoming Deadlines</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">React Tutorial Series</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Due tomorrow</p>
              </div>
              <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">Urgent</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">Node.js Authentication</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Due in 3 days</p>
              </div>
              <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">Soon</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">My Schedule</h3>
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">Review: Database Design</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Today, 2:00 PM</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">Write: API Best Practices</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Tomorrow, 10:00 AM</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Backup Tab Component
const BackupTab = ({ user }) => {
  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Data Backup & Export</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 dark:text-white mb-3">Export Data</h4>
            <div className="space-y-2">
              <button className="w-full flex items-center justify-between p-3 border border-neutral-200 dark:border-neutral-700 rounded-lg hover:bg-gray-50 dark:hover:bg-neutral-700 transition-colors">
                <span className="text-sm">Export All Blogs</span>
                <IconDownload className="h-4 w-4" />
              </button>
              <button className="w-full flex items-center justify-between p-3 border border-neutral-200 dark:border-neutral-700 rounded-lg hover:bg-gray-50 dark:hover:bg-neutral-700 transition-colors">
                <span className="text-sm">Export User Data</span>
                <IconDownload className="h-4 w-4" />
              </button>
              <button className="w-full flex items-center justify-between p-3 border border-neutral-200 dark:border-neutral-700 rounded-lg hover:bg-gray-50 dark:hover:bg-neutral-700 transition-colors">
                <span className="text-sm">Export Analytics</span>
                <IconDownload className="h-4 w-4" />
              </button>
            </div>
          </div>
          
          <div>
            <h4 className="font-medium text-gray-900 dark:text-white mb-3">Import Data</h4>
            <div className="space-y-2">
              <button className="w-full flex items-center justify-between p-3 border-2 border-dashed border-neutral-300 dark:border-neutral-600 rounded-lg hover:border-blue-400 transition-colors">
                <span className="text-sm">Import Blogs</span>
                <IconUpload className="h-4 w-4" />
              </button>
              <button className="w-full flex items-center justify-between p-3 border-2 border-dashed border-neutral-300 dark:border-neutral-600 rounded-lg hover:border-blue-400 transition-colors">
                <span className="text-sm">Import Users</span>
                <IconUpload className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Backup History</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">Full System Backup</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">January 15, 2024 - 2:30 AM</p>
            </div>
            <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Complete</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">Database Backup</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">January 14, 2024 - 11:45 PM</p>
            </div>
            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Complete</span>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Backup Settings</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Automatic Daily Backup
              </label>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Create automatic backups every day at 2:00 AM
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" defaultChecked className="sr-only peer" />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
            </label>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Keep Backup History
              </label>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Retain backup files for 30 days
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" defaultChecked className="sr-only peer" />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OptionalPage;