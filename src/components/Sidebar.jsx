"use client";
import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Sidebar, SidebarBody, SidebarLink } from "./ui/sidebar";
import {
  IconArrowLeft,
  IconBrandTabler,
  IconSettings,
  IconUserBolt,
  IconEdit,
  IconUsers,
  IconClipboardList,
  IconStar,
} from "@tabler/icons-react";
import { motion } from "motion/react";
import { cn } from "../lib/utils";
import { useAuth } from '../context/AuthContext';

export function DashboardSidebar({ children, user }) {
  const navigate = useNavigate();
  const { apiCall } = useAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  // Define all possible navigation links with role restrictions
  const allLinks = [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: <IconBrandTabler className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />,
      roles: ["Admin", "BlogIdeaGiver", "BlogAssigner", "BlogWriter", "BlogClusterReviewer", "BlogReviewer1", "BlogReviewer2", "BlogDesigner", "BlogImageReviewer", "BlogFinalReviewer", "BlogPublisher"]
    },
    {
      label: "Blogs",
      href: "/dashboard/blogs",
      icon: <IconEdit className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />,
      roles: ["Admin", "BlogIdeaGiver", "BlogAssigner", "BlogWriter", "BlogClusterReviewer", "BlogReviewer1", "BlogReviewer2", "BlogDesigner", "BlogImageReviewer", "BlogFinalReviewer", "BlogPublisher"]
    },
    {
      label: "All Users",
      href: "/dashboard/users",
      icon: <IconUsers className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />,
      roles: ["Admin"] // Only admins can see all users
    },
    {
      label: "Assign",
      href: "/dashboard/assign",
      icon: <IconClipboardList className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />,
      roles: ["Admin", "BlogAssigner"] // Only admins and assigners
    },
    {
      label: "Optional",
      href: "/dashboard/optional",
      icon: <IconStar className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />,
      roles: ["Admin", "BlogIdeaGiver", "BlogAssigner", "BlogWriter", "BlogReviewer1", "BlogReviewer2", "BlogDesigner", "BlogImageReviewer", "BlogPublisher"]
    },
  ];

  // Filter links based on user role
  const links = allLinks.filter(link =>
    user?.role && link.roles.includes(user.role)
  );

  // Add logout link
  const logoutLink = {
    label: "Logout",
    href: "#",
    icon: <IconArrowLeft className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />,
    onClick: handleLogout
  };

  async function handleLogout() {
    try {
      // Use apiCall instead of fetch
      console.log("I am here")
      const response = await apiCall('http://localhost:3000/api/v1/auth/logout', {
        method: 'POST'
      });

      // Always clear localStorage and navigate, even if API call fails
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken'); // Also remove refresh token
      localStorage.removeItem('user');
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
      // Still clear localStorage and navigate even on error
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      navigate('/login');
    }
  }

  const handleLinkClick = (link) => {
    if (link.onClick) {
      link.onClick();
    } else {
      navigate(link.href);
    }
  };

  return (
    <div
      className={cn(
        "mx-auto flex w-full flex-1 flex-col overflow-hidden rounded-md border border-neutral-200 bg-gray-100 md:flex-row dark:border-neutral-700 dark:bg-neutral-800",
        "h-screen w-screen"
      )}>
      <Sidebar open={open} setOpen={setOpen}>
        <SidebarBody className="justify-between gap-10">
          <div className="flex flex-1 flex-col overflow-x-hidden overflow-y-auto">
            {open ? <Logo /> : <LogoIcon />}
            <div className="mt-8 flex flex-col gap-2">
              {links.map((link, idx) => (
                <SidebarLink
                  key={idx}
                  link={{
                    ...link,
                    onClick: () => handleLinkClick(link)
                  }}
                  className={location.pathname === link.href ? "bg-neutral-200 dark:bg-neutral-700" : ""}
                />
              ))}
              <SidebarLink
                link={{
                  label: "Logout",
                  href: "#",
                  icon: <IconArrowLeft className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />,
                  onClick: () => {  // Remove the (e) parameter since no event is passed
                    console.log("Logout clicked!");
                    handleLogout();
                  }
                }}
              />
            </div>
          </div>
          <div>
            <SidebarLink
              link={{
                label: user?.name || "User",
                href: "/dashboard/profile",
                icon: (
                  <div className="h-7 w-7 shrink-0 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                    <span className="text-white text-sm font-medium">
                      {user?.name?.charAt(0)?.toUpperCase() || "U"}
                    </span>
                  </div>
                ),
              }}
            />
          </div>
        </SidebarBody>
      </Sidebar>
      <div className="flex flex-1">
        <div className="flex h-full w-full flex-1 flex-col gap-2 rounded-tl-2xl border border-neutral-200 bg-white p-2 md:p-10 dark:border-neutral-700 dark:bg-neutral-900">
          {children}
        </div>
      </div>
    </div>
  );
}

export const Logo = () => {
  return (
    <a
      href="#"
      className="relative z-20 flex items-center space-x-2 py-1 text-sm font-normal text-black">
      <div className="h-5 w-6 shrink-0 rounded-tl-lg rounded-tr-sm rounded-br-lg rounded-bl-sm bg-black dark:bg-white" />
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="font-medium whitespace-pre text-black dark:text-white">
        Blog Pipeline
      </motion.span>
    </a>
  );
};

export const LogoIcon = () => {
  return (
    <a
      href="#"
      className="relative z-20 flex items-center space-x-2 py-1 text-sm font-normal text-black">
      <div className="h-5 w-6 shrink-0 rounded-tl-lg rounded-tr-sm rounded-br-lg rounded-bl-sm bg-black dark:bg-white" />
    </a>
  );
};