// ============================================================
// menu-data.js
// Central repository of all default data for the Menu Manager:
//   - PAGE_DATA / PAGE_LIST : all known pages
//   - DEFAULT_CONFIG        : default dashboard bottoms/tabs per role
//   - DEFAULT_NAVIGATION    : default sidebar navigation per role
// Loaded before menu-manager.html's inline script.
// ============================================================

(function () {
  'use strict';

  // ---------- PAGE DATA ----------
  const PAGE_DATA = {
    'dashboard.html':                { name: 'Dashboard',             icon: 'fa-tachometer-alt', title: 'Dashboard' },
    'reports-summary.html':          { name: 'Summary',               icon: 'fa-list',           title: 'Summary Reports' },
    'sales-reports.html':            { name: 'Sales',                 icon: 'fa-chart-line',     title: 'Sales Reports' },
    'overall-reports.html':          { name: 'Overall reports',       icon: 'fa-globe',          title: 'Overall Reports' },
    'p-o-s.html':                    { name: 'P O S',                 icon: 'fa-cash-register',  title: 'Point of Sale' },
    'pos-transaction.html':          { name: 'P O S Transactions',    icon: 'fa-exchange-alt',   title: 'POS Transactions' },
    'pos-settings.html':             { name: 'P O S Settings',        icon: 'fa-cog',            title: 'POS Settings' },
    'admin-approval.html':           { name: 'Approval',              icon: 'fa-check-circle',   title: 'Approval' },
    'auditing.html':                 { name: 'Inventory Auditing',    icon: 'fa-clipboard-check',title: 'Inventory Auditing' },
    'inventory-reports.html':        { name: 'Inventory Reports',     icon: 'fa-file-alt',       title: 'Inventory Reports' },
    'customer-debt.html':            { name: 'Customer Debt',         icon: 'fa-hand-holding-usd',title: 'Customer Debt' },
    'inventory.html':                { name: 'Inventory',             icon: 'fa-warehouse',      title: 'Inventory' },
    'order-tracking.html':           { name: 'Order Tracking',        icon: 'fa-truck',          title: 'Order Tracking' },
    'order-summary.html':            { name: 'Order Summary',         icon: 'fa-clipboard-list', title: 'Order Summary' },
    'sales.html':                    { name: 'Sales',                 icon: 'fa-dollar-sign',    title: 'Sales' },
    'purchase-history.html':         { name: 'Purchase History',      icon: 'fa-history',        title: 'Purchase History' },
    'edit-order-sale.html':          { name: 'Edit O&S',              icon: 'fa-edit',           title: 'Edit Order & Sale' },
    'track-users.html':              { name: 'Track User',            icon: 'fa-user-search',    title: 'Track User' },
    'manage-users.html':             { name: 'Manage User',           icon: 'fa-user-edit',      title: 'Manage Users' },
    'create-user.html':              { name: 'Create User',           icon: 'fa-user-plus',      title: 'Create User' },
    'saller-reports-summary.html':   { name: 'Summary',               icon: 'fa-list',           title: 'Summary Reports' },
    'saller-sales-reports.html':     { name: 'Sales',                 icon: 'fa-chart-line',     title: 'Sales Reports' },
    'saller-approval.html':          { name: 'Approval',              icon: 'fa-check-circle',   title: 'Approval' },
    'upgrade-processing.html':       { name: 'Web Engine',            icon: 'fa-code',           title: 'Web Engine' },
    'admin-other-tab.html':          { name: 'Other',                 icon: 'fa-folder',         title: 'Other Tools' },
    'confirm-action.html':           { name: 'Confirm Action',        icon: 'fa-check-double',   title: 'Confirm Action' },
    'analytics.html':                { name: 'Analytics',             icon: 'fa-chart-pie',      title: 'Analytics' },
    'ceo-dashboard.html':            { name: 'Overview',              icon: 'fa-chart-pie',      title: 'CEO Overview' },
    'ceo-reports.html':              { name: 'Reports',               icon: 'fa-file-alt',       title: 'CEO Reports' },
    'manager-tasks.html':            { name: 'Tasks',                 icon: 'fa-check-circle',   title: 'Tasks' },
    'manager-team.html':             { name: 'Team',                  icon: 'fa-users',          title: 'Team' },
    'pm-active.html':                { name: 'Active',                icon: 'fa-play',           title: 'Active Projects' },
    'pm-archived.html':              { name: 'Archived',              icon: 'fa-archive',        title: 'Archived' },
    'dev-issues.html':               { name: 'Issues',                icon: 'fa-bug',            title: 'Issues' },
    'dev-commits.html':              { name: 'Commits',               icon: 'fa-code-branch',    title: 'Commits' }
  };

  const PAGE_LIST = Object.keys(PAGE_DATA).sort();

  // ---------- DEFAULT DASHBOARD CONFIG ----------
  const DEFAULT_CONFIG = {
    admin: [
      { id: 'bottom_reports', icon: 'fa-chart-bar', label: 'Reports', tabs: [
          { name: 'Summary',            icon: 'fa-list',            link: 'reports-summary.html',   title: 'Summary Reports',   order: 1 },
          { name: 'Sales',              icon: 'fa-chart-line',      link: 'sales-reports.html',     title: 'Sales Reports',     order: 2 },
          { name: 'Overall reports',    icon: 'fa-globe',           link: 'overall-reports.html',   title: 'Overall Reports',   order: 3 },
          { name: 'P O S',              icon: 'fa-cash-register',   link: 'p-o-s.html',             title: 'Point of Sale',     order: 4 },
          { name: 'P O S Transactions', icon: 'fa-exchange-alt',    link: 'pos-transaction.html',   title: 'POS Transactions',  order: 5 },
          { name: 'P O S Settings',     icon: 'fa-cog',             link: 'pos-settings.html',      title: 'POS Settings',      order: 6 },
          { name: 'Approval',           icon: 'fa-check-circle',    link: 'admin-approval.html',    title: 'Approval',          order: 7 },
          { name: 'Inventory Auditing', icon: 'fa-clipboard-check', link: 'auditing.html',          title: 'Inventory Auditing',order: 8 },
          { name: 'Inventory Reports',  icon: 'fa-file-alt',        link: 'inventory-reports.html', title: 'Inventory Reports', order: 9 },
          { name: 'Customer Debt',      icon: 'fa-hand-holding-usd',link: 'customer-debt.html',     title: 'Customer Debt',     order: 10 }
        ] },
      { id: 'bottom_stock', icon: 'fa-boxes', label: 'Stock', tabs: [
          { name: 'Inventory',        icon: 'fa-warehouse',       link: 'inventory.html',         title: 'Inventory',        order: 1 },
          { name: 'Order Tracking',   icon: 'fa-truck',           link: 'order-tracking.html',    title: 'Order Tracking',   order: 2 },
          { name: 'Order Summary',    icon: 'fa-clipboard-list',  link: 'order-summary.html',     title: 'Order Summary',    order: 3 },
          { name: 'Sales',            icon: 'fa-dollar-sign',     link: 'sales.html',             title: 'Sales',            order: 4 },
          { name: 'Purchase History', icon: 'fa-history',         link: 'purchase-history.html',  title: 'Purchase History', order: 5 },
          { name: 'Edit O&S',         icon: 'fa-edit',            link: 'edit-order-sale.html',   title: 'Edit Order & Sale',order: 6 },
          { name: 'Daily Stock',         icon: 'fa-box',            link: 'daily-stock.html',   title: 'Daily Stock',order: 6 }
        ] },
      { id: 'bottom_users', icon: 'fa-users', label: 'Users', tabs: [
          { name: 'Track User',  icon: 'fa-user-search', link: 'track-users.html',  title: 'Track User',   order: 1 },
          { name: 'Manage User', icon: 'fa-user-edit',   link: 'manage-users.html', title: 'Manage Users', order: 2 },
          { name: 'Create User', icon: 'fa-user-plus',   link: 'create-user.html',  title: 'Create User',  order: 3 }
        ] },
      { id: 'bottom_web',   icon: 'fa-cogs',       label: 'Web',   tabs: [
          { name: 'Web Engine', icon: 'fa-code', link: 'upgrade-processing.html', title: 'Web Engine', order: 1 }
        ] },
      { id: 'bottom_other', icon: 'fa-ellipsis-h', label: 'Other', tabs: [
          { name: 'Other', icon: 'fa-folder', link: 'admin-other-tab.html', title: 'Other Tools', order: 1 }
        ] }
    ],
    'sales manager': [
      { id: 'bottom_sales', icon: 'fa-shopping-cart', label: 'Sales', tabs: [
          { name: 'Sales',            icon: 'fa-cart-plus',     link: 'sales.html',             title: 'Sales Dashboard',   order: 1 },
          { name: 'Purchase History', icon: 'fa-history',       link: 'purchase-history.html',  title: 'Purchase History',  order: 2 },
          { name: 'Confirm Action',   icon: 'fa-check-double',  link: 'confirm-action.html',    title: 'Confirm Action',    order: 3 },
          { name: 'P O S',            icon: 'fa-cash-register', link: 'p-o-s.html',             title: 'POS',               order: 4 },
          { name: 'P O S Transactions',icon: 'fa-exchange-alt', link: 'pos-transaction.html',   title: 'POS Transactions',  order: 5 }
        ] },
      { id: 'bottom_reports_sm', icon: 'fa-chart-bar', label: 'Reports', tabs: [
          { name: 'Summary',  icon: 'fa-list',        link: 'saller-reports-summary.html', title: 'Summary Reports', order: 1 },
          { name: 'Sales',    icon: 'fa-chart-line',  link: 'saller-sales-reports.html',   title: 'Sales Reports',   order: 2 },
          { name: 'Approval', icon: 'fa-check-circle',link: 'saller-approval.html',        title: 'Approval',        order: 3 }
        ] },
      { id: 'bottom_customers', icon: 'fa-users', label: 'Customers', tabs: [
          { name: 'Customer Debt', icon: 'fa-hand-holding-usd', link: 'customer-debt.html', title: 'Customer Debt', order: 1 }
        ] },
      { id: 'bottom_analytics', icon: 'fa-chart-line', label: 'Analytics', tabs: [
          { name: 'Analytics', icon: 'fa-chart-pie', link: 'analytics.html', title: 'Analytics', order: 1 }
        ] }
    ],
    'ceo': [
      { id: 'bottom_dashboard', icon: 'fa-tachometer-alt', label: 'Dashboard', tabs: [
          { name: 'Overview', icon: 'fa-chart-pie', link: 'ceo-dashboard.html', title: 'CEO Overview', order: 1 },
          { name: 'Reports',  icon: 'fa-file-alt',  link: 'ceo-reports.html',   title: 'CEO Reports',  order: 2 }
        ] }
    ],
    'manager': [
      { id: 'bottom_ops', icon: 'fa-tasks', label: 'Operations', tabs: [
          { name: 'Tasks', icon: 'fa-check-circle', link: 'manager-tasks.html', title: 'Tasks', order: 1 },
          { name: 'Team',  icon: 'fa-users',        link: 'manager-team.html',  title: 'Team',  order: 2 }
        ] }
    ],
    'user': [
      { id: 'bottom_ops', icon: 'fa-tasks', label: 'Operations', tabs: [
          { name: 'Dashboard', icon: 'fa-tachometer-alt', link: 'dashboard.html', title: 'Dashboard', order: 1 }
        ] }
    ],
    'project-manager': [
      { id: 'bottom_projects', icon: 'fa-project-diagram', label: 'Projects', tabs: [
          { name: 'Active',   icon: 'fa-play',    link: 'pm-active.html',   title: 'Active Projects', order: 1 },
          { name: 'Archived', icon: 'fa-archive', link: 'pm-archived.html', title: 'Archived',        order: 2 }
        ] }
    ],
    'developer': [
      { id: 'bottom_dev', icon: 'fa-code', label: 'Dev', tabs: [
          { name: 'Issues',  icon: 'fa-bug',         link: 'dev-issues.html',  title: 'Issues',  order: 1 },
          { name: 'Commits', icon: 'fa-code-branch', link: 'dev-commits.html', title: 'Commits', order: 2 }
        ] }
    ]
  };

  // ---------- DEFAULT SIDEBAR NAVIGATION ----------
  const DEFAULT_NAVIGATION = {
    general: [
      { id: 'general', label: 'General', items: [
          { icon: 'fa-info-circle', text: 'About Us',        href: '#.html' },
          { icon: 'fa-headset',     text: 'Contact Support', href: '#.html' }
        ] }
    ],
    admin: [
      { id: 'administration', label: 'Administration', items: [
          { icon: 'fa-cog', text: 'System Settings', href: '#.html' }
        ] }
    ],
    'sales manager': [
      { id: 'sales', label: 'Sales Management', items: [] }
    ],
    'user': [
      { id: 'sales', label: 'Sales Management', items: [] }
    ],
    'customer': [
      { id: 'customer', label: 'Customer', items: [
          { icon: 'fa-history', text: 'Order History', href: '#.html' }
        ] }
    ],
    'ceo': [],
    'manager': [],
    'project-manager': [],
    'developer': []
  };

  // Expose to global
  window.MENU_DATA = {
    PAGE_DATA,
    PAGE_LIST,
    DEFAULT_CONFIG,
    DEFAULT_NAVIGATION
  };
})();