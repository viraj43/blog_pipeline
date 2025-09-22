import React, { useState, useEffect } from 'react';
import { IconEdit, IconUsers, IconClipboardList, IconStar, IconEye, IconTrendingUp } from '@tabler/icons-react';

const DashboardHome = ({ user }) => {
  const [stats, setStats] = useState({
    totalBlogs: 0,
    myBlogs: 0,
    pendingReviews: 0,
    published: 0
  });
  const [recentBlogs, setRecentBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('accessToken');

      // Fetch dashboard stats (you'll need to create these endpoints)
      const statsResponse = await fetch('/api/v1/dashboard/stats', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData.data);
      }

      // Fetch recent blogs
      const blogsResponse = await fetch('/api/v1/blogs?limit=5', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (blogsResponse.ok) {
        const blogsData = await blogsResponse.json();
        setRecentBlogs(blogsData.data.blogs || []);
      }

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const getRoleBasedQuickActions = () => {
    const role = user?.role;

    switch (role) {
      case 'Admin':
        return [
          { title: 'Manage Users', icon: IconUsers, color: 'bg-blue-50 text-blue-700', path: '/users' },
          { title: 'System Analytics', icon: IconTrendingUp, color: 'bg-green-50 text-green-700', path: '/analytics' },
          { title: 'Assign Tasks', icon: IconClipboardList, color: 'bg-purple-50 text-purple-700', path: '/assign' },
          { title: 'View All Blogs', icon: IconEdit, color: 'bg-yellow-50 text-yellow-700', path: '/blogs' }
        ];

      case 'BlogIdeaGiver':
        return [
          { title: 'Submit New Idea', icon: IconEdit, color: 'bg-amber-50 text-amber-700', action: 'createIdea' },
          { title: 'Track My Ideas', icon: IconTrendingUp, color: 'bg-blue-50 text-blue-700', path: '/my-ideas' },
          { title: 'Idea Guidelines', icon: IconClipboardList, color: 'bg-green-50 text-green-700', path: '/guidelines' },
          { title: 'Performance Analytics', icon: IconStar, color: 'bg-purple-50 text-purple-700', path: '/analytics' }
        ];

      case 'BlogAssigner':
        return [
          { title: 'Assign Blogs', icon: IconClipboardList, color: 'bg-blue-50 text-blue-700', path: '/assign' },
          { title: 'Team Workload', icon: IconUsers, color: 'bg-green-50 text-green-700', path: '/workload' },
          { title: 'Workflow Status', icon: IconTrendingUp, color: 'bg-purple-50 text-purple-700', path: '/workflow' },
          { title: 'Assignment History', icon: IconEdit, color: 'bg-yellow-50 text-yellow-700', path: '/history' }
        ];

      case 'BlogWriter':
        return [
          { title: 'Start Writing', icon: IconEdit, color: 'bg-blue-50 text-blue-700', action: 'startWriting' },
          { title: 'View Assignments', icon: IconClipboardList, color: 'bg-green-50 text-green-700', path: '/my-tasks' },
          { title: 'Writing Guidelines', icon: IconStar, color: 'bg-purple-50 text-purple-700', path: '/guidelines' },
          { title: 'Submit for Review', icon: IconSend, color: 'bg-yellow-50 text-yellow-700', action: 'submitReview' }
        ];

      case 'BlogClusterReviewer':
        return [
          { title: 'Review Clusters', icon: IconEye, color: 'bg-orange-50 text-orange-700', path: '/review-queue' },
          { title: 'Review Guidelines', icon: IconClipboardList, color: 'bg-blue-50 text-blue-700', path: '/guidelines' },
          { title: 'Review History', icon: IconTrendingUp, color: 'bg-green-50 text-green-700', path: '/history' },
          { title: 'Feedback Templates', icon: IconEdit, color: 'bg-purple-50 text-purple-700', path: '/templates' }
        ];

      default:
        return [
          { title: 'My Tasks', icon: IconEdit, color: 'bg-blue-50 text-blue-700', path: '/tasks' },
          { title: 'View Progress', icon: IconTrendingUp, color: 'bg-green-50 text-green-700', path: '/progress' },
          { title: 'Guidelines', icon: IconClipboardList, color: 'bg-purple-50 text-purple-700', path: '/guidelines' },
          { title: 'Help & Support', icon: IconStar, color: 'bg-yellow-50 text-yellow-700', path: '/help' }
        ];
    }
  };

  const getRoleBasedStats = () => {
    const role = user?.role;

    switch (role) {
      case 'Admin':
        return [
          { title: 'Total Blogs', value: stats.totalBlogs, icon: IconEdit, color: 'bg-blue-500' },
          { title: 'All Users', value: stats.totalUsers || 22, icon: IconUsers, color: 'bg-green-500' },
          { title: 'Pending Reviews', value: stats.pendingReviews, icon: IconClipboardList, color: 'bg-yellow-500' },
          { title: 'Published Today', value: stats.publishedToday || 3, icon: IconStar, color: 'bg-purple-500' }
        ];

      case 'BlogIdeaGiver':
        return [
          { title: 'Ideas Submitted', value: stats.myIdeas || 0, icon: IconEdit, color: 'bg-amber-500' },
          { title: 'Approved Ideas', value: stats.approvedIdeas || 0, icon: IconStar, color: 'bg-green-500' },
          { title: 'In Progress', value: stats.ideasInProgress || 0, icon: IconTrendingUp, color: 'bg-blue-500' },
          { title: 'Published', value: stats.ideasPublished || 0, icon: IconCheckCircle, color: 'bg-emerald-500' }
        ];

      case 'BlogAssigner':
        return [
          { title: 'Unassigned Blogs', value: stats.unassignedBlogs || 0, icon: IconClipboardList, color: 'bg-red-500' },
          { title: 'Team Members', value: stats.teamMembers || 20, icon: IconUsers, color: 'bg-blue-500' },
          { title: 'This Week Assigned', value: stats.weeklyAssigned || 0, icon: IconTrendingUp, color: 'bg-green-500' },
          { title: 'Workflow Bottlenecks', value: stats.bottlenecks || 0, icon: IconAlertTriangle, color: 'bg-yellow-500' }
        ];

      case 'BlogWriter':
        return [
          { title: 'Assigned to Me', value: stats.myAssigned || 0, icon: IconEdit, color: 'bg-blue-500' },
          { title: 'In Progress', value: stats.inProgress || 0, icon: IconClock, color: 'bg-yellow-500' },
          { title: 'Pending Revisions', value: stats.needsRevision || 0, icon: IconAlertTriangle, color: 'bg-red-500' },
          { title: 'Completed', value: stats.myCompleted || 0, icon: IconCheckCircle, color: 'bg-green-500' }
        ];

      case 'BlogClusterReviewer':
        return [
          { title: 'Pending Reviews', value: stats.pendingClusterReviews || 0, icon: IconClipboardList, color: 'bg-orange-500' },
          { title: 'Reviewed Today', value: stats.reviewedToday || 0, icon: IconEye, color: 'bg-blue-500' },
          { title: 'Approval Rate', value: `${stats.approvalRate || 0}%`, icon: IconTrendingUp, color: 'bg-green-500' },
          { title: 'Avg Review Time', value: `${stats.avgReviewTime || 0}h`, icon: IconClock, color: 'bg-purple-500' }
        ];

      case 'BlogReviewer1':
        return [
          { title: 'Review Queue', value: stats.pendingReviews || 0, icon: IconClipboardList, color: 'bg-blue-500' },
          { title: 'Reviewed This Week', value: stats.weeklyReviews || 0, icon: IconEye, color: 'bg-green-500' },
          { title: 'Urgent Reviews', value: stats.urgentReviews || 0, icon: IconAlertTriangle, color: 'bg-red-500' },
          { title: 'Quality Score', value: `${stats.qualityScore || 0}%`, icon: IconStar, color: 'bg-purple-500' }
        ];

      case 'BlogReviewer2':
        return [
          { title: 'Final Review Queue', value: stats.finalReviews || 0, icon: IconClipboardList, color: 'bg-indigo-500' },
          { title: 'Approved for Design', value: stats.approvedForDesign || 0, icon: IconCheckCircle, color: 'bg-green-500' },
          { title: 'Sent Back', value: stats.sentBack || 0, icon: IconAlertTriangle, color: 'bg-red-500' },
          { title: 'Consistency Score', value: `${stats.consistencyScore || 0}%`, icon: IconTrendingUp, color: 'bg-blue-500' }
        ];

      case 'BlogDesigner':
        return [
          { title: 'Design Tasks', value: stats.designTasks || 0, icon: IconPalette, color: 'bg-pink-500' },
          { title: 'In Progress', value: stats.designInProgress || 0, icon: IconClock, color: 'bg-yellow-500' },
          { title: 'Completed Designs', value: stats.completedDesigns || 0, icon: IconCheckCircle, color: 'bg-green-500' },
          { title: 'Revision Requests', value: stats.designRevisions || 0, icon: IconAlertTriangle, color: 'bg-red-500' }
        ];

      case 'BlogImageReviewer':
        return [
          { title: 'Images to Review', value: stats.imagesToReview || 0, icon: IconCamera, color: 'bg-purple-500' },
          { title: 'Approved Images', value: stats.approvedImages || 0, icon: IconCheckCircle, color: 'bg-green-500' },
          { title: 'Rejected Images', value: stats.rejectedImages || 0, icon: IconAlertTriangle, color: 'bg-red-500' },
          { title: 'Brand Compliance', value: `${stats.brandCompliance || 0}%`, icon: IconStar, color: 'bg-blue-500' }
        ];

      case 'BlogFinalReviewer':
        return [
          { title: 'Final Review Queue', value: stats.finalQueue || 0, icon: IconClipboardList, color: 'bg-slate-500' },
          { title: 'Ready to Publish', value: stats.readyToPublish || 0, icon: IconCheckCircle, color: 'bg-green-500' },
          { title: 'Quality Issues', value: stats.qualityIssues || 0, icon: IconAlertTriangle, color: 'bg-red-500' },
          { title: 'Final Approval Rate', value: `${stats.finalApprovalRate || 0}%`, icon: IconTrendingUp, color: 'bg-purple-500' }
        ];

      case 'BlogPublisher':
        return [
          { title: 'Ready to Publish', value: stats.readyToPublish || 0, icon: IconSend, color: 'bg-green-500' },
          { title: 'Published Today', value: stats.publishedToday || 0, icon: IconCheckCircle, color: 'bg-blue-500' },
          { title: 'Scheduled Posts', value: stats.scheduledPosts || 0, icon: IconCalendar, color: 'bg-purple-500' },
          { title: 'Total Published', value: stats.totalPublished || 0, icon: IconStar, color: 'bg-emerald-500' }
        ];

      default:
        return [
          { title: 'My Tasks', value: stats.myTasks || 0, icon: IconEdit, color: 'bg-blue-500' },
          { title: 'Completed', value: stats.completed || 0, icon: IconStar, color: 'bg-green-500' },
          { title: 'Pending', value: stats.pending || 0, icon: IconClipboardList, color: 'bg-yellow-500' },
          { title: 'Total Items', value: stats.total || 0, icon: IconTrendingUp, color: 'bg-purple-500' }
        ];
    }
  };

  const getStatusBadge = (status) => {
    const statusColors = {
      'idea': 'bg-gray-100 text-gray-800',
      'assigned': 'bg-blue-100 text-blue-800',
      'draft': 'bg-yellow-100 text-yellow-800',
      'review1_pending': 'bg-orange-100 text-orange-800',
      'review2_pending': 'bg-orange-100 text-orange-800',
      'published': 'bg-green-100 text-green-800',
      'archived': 'bg-red-100 text-red-800'
    };

    return statusColors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            {getGreeting()}, {user?.name}!
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Welcome to your {user?.role} dashboard
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {getRoleBasedStats().map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
                    {stat.title}
                  </p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                    {stat.value}
                  </p>
                </div>
                <div className={`${stat.color} p-3 rounded-full`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Blogs */}
        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700">
          <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Recent Blogs
            </h2>
          </div>
          <div className="p-6">
            {recentBlogs.length > 0 ? (
              <div className="space-y-4">
                {recentBlogs.map((blog) => (
                  <div key={blog._id} className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <div className="h-2 w-2 bg-blue-500 rounded-full mt-2"></div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {blog.title}
                      </p>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(blog.status)}`}>
                          {blog.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {new Date(blog.updatedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 dark:text-gray-400 text-center py-4">
                No recent blogs found
              </p>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm border border-neutral-200 dark:border-neutral-700">
          <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Quick Actions
            </h2>
          </div>
          <div className="p-6">
            // In your Quick Actions section, replace the existing buttons with:
            <div className="space-y-3">
              {getRoleBasedQuickActions().map((action, index) => (
                <button
                  key={index}
                  className={`w-full text-left px-4 py-3 rounded-lg ${action.color} hover:opacity-80 transition-colors`}
                  onClick={() => action.path ? navigate(action.path) : handleAction(action.action)}
                >
                  <div className="flex items-center space-x-3">
                    <action.icon className="h-5 w-5" />
                    <span>{action.title}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;