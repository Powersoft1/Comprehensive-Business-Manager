// ============================================================
// menu-data.js
// ------------------------------------------------------------
// DEFAULT_CONFIG and DEFAULT_NAVIGATION support COMBINED ROLE KEYS.
// A key like:
//
//   "project manager, project viewer, admin, manager, ceo, general manager": [ ... ]
//
// applies the same bottoms + tabs to ALL those roles.
//
// Also:
//   - PAGE_DATA now has a `pageStatus` field on every page
//   - PAGE_STATUSES constant is exported
//   - getPageStatus / getPageStatusMeta helpers
// ============================================================

(function () {
  'use strict';

  // ---------- PAGE STATUS ----------
  const PAGE_STATUSES = [
    { value: 'active',      label: 'Active',      color: '#22c55e', icon: 'fa-check-circle' },
    { value: 'inactive',    label: 'Inactive',    color: '#6b7280', icon: 'fa-eye-slash' },
    { value: 'maintenance', label: 'Maintenance', color: '#f59e0b', icon: 'fa-tools' },
    { value: 'blocked',     label: 'Blocked',     color: '#ef4444', icon: 'fa-ban' }
  ];

  const DEFAULT_MANAGEMENT_ROLES = ['admin', 'project manager', 'manager', 'ceo', 'project viewer', 'general manager'];

  // ---------- PAGE DATA ----------
  // `pageStatus` = 'active' | 'inactive' | 'maintenance' | 'blocked'
  const PAGE_DATA = {
    'login.html':              { name: 'Login',              icon: 'fa-sign-in-alt',            title: 'Login',                  pageStatus: 'active' },
    'dashboard-menu.html':     { name: 'Dashboard Menu',         icon: 'fa-th-large',               title: 'Dashboard Menu',         pageStatus: 'active' },
    'menu-manager.html':       { name: 'Menu Manager',           icon: 'fa-list',                   title: 'Menu Manager',           pageStatus: 'active' },
    'index.html':              { name: 'Dashboard',              icon: 'fa-tachometer-alt',         title: 'Dashboard',              pageStatus: 'active' },
    'orders.html':             { name: 'Place Order',            icon: 'fa-shopping-cart',          title: 'Place Order',            pageStatus: 'active' },
    'chat-list.html':          { name: 'Live Chat',              icon: 'fa-comments',               title: 'Live Chat',              pageStatus: 'active' },
    'sales.html':              { name: 'Sales',                  icon: 'fa-cash-register',          title: 'Sales',                  pageStatus: 'active' },
    'main-section-sales.html': { name: 'Main Sales',              icon: 'fa-cash-register',          title: 'Main Sales',             pageStatus: 'active' },
    'sales-transactions.html': { name: 'Sales Transactions',     icon: 'fa-history',                title: 'Sales Transactions',     pageStatus: 'active' },
    'daily-sales.html':        { name: 'Daily Sales',            icon: 'fa-chart-simple',           title: 'Daily Sales',            pageStatus: 'active' },
    'daily-returns.html':      { name: 'Daily Returns',          icon: 'fa-undo',                   title: 'Daily Returns',          pageStatus: 'active' },
    'finance-activities.html': { name: 'Finance Checkout',      icon: 'fa-list-check',             title: 'Finance Checkout',      pageStatus: 'active' },
    'finance.html':            { name: 'Finance',                icon: 'fa-money-bill-transfer',    title: 'Finance',                pageStatus: 'active' },
    'finance-transactions.html': { name: 'Finance Transactions',  icon: 'fa-receipt',             title: 'Finance Transactions',  pageStatus: 'active' },
    'sales-tab.html':          { name: 'Sales Management',       icon: 'fa-chart-line',             title: 'Sales Management',       pageStatus: 'active' },
    'stock-management.html':   { name: 'Stock Management',       icon: 'fa-boxes',                  title: 'Stock Management',       pageStatus: 'active' },
    'stock-history.html':      { name: 'Stock History',          icon: 'fa-history',                title: 'Stock History',          pageStatus: 'active' },
    'allocate-stock.html':     { name: 'Stock Allocation',       icon: 'fa-arrow-right-arrow-left', title: 'Stock Allocation',       pageStatus: 'active' },
    'allocation-history.html': { name: 'Allocation History',     icon: 'fa-history',                title: 'Allocation History',     pageStatus: 'active' },
    'product-management.html': { name: 'Product Management',     icon: 'fa-cubes',                  title: 'Product Management',     pageStatus: 'active' },
    'reports.html':            { name: 'Reports & Analytics', icon: 'fa-chart-pie', title: 'Reports & Analytics', pageStatus: 'active' },
    'orders-report.html':      { name: 'Orders Reports',         icon: 'fa-chart-line',             title: 'Orders Reports',         pageStatus: 'active' },
    'manage-customers.html':   { name: 'Manage Customers',       icon: 'fa-user-edit',              title: 'Manage Customers',       pageStatus: 'active' },
    'create-customer.html':    { name: 'Create Customer',        icon: 'fa-user-plus',              title: 'Create Customer',        pageStatus: 'active' },
    'register-customer.html':  { name: 'Register Customer/User', icon: 'fa-user-plus',              title: 'Register Customer / User', pageStatus: 'active' },
    'manage-users.html':       { name: 'Manage Users',           icon: 'fa-user-edit',              title: 'Manage Users',           pageStatus: 'active' },
    'users-settings.html':     { name: 'Users Settings',         icon: 'fa-user-cog',               title: 'Users Settings',         pageStatus: 'active' },
    'create-user.html':        { name: 'Create User',            icon: 'fa-user-plus',              title: 'Create User',            pageStatus: 'active' },
    'track-users.html':        { name: 'Track Users',            icon: 'fa-user-search',            title: 'Track Users',            pageStatus: 'active' },
    'users-management.html':   { name: 'User Management',        icon: 'fa-users-cog',              title: 'User Management',        pageStatus: 'active' },
    'general-setting.html':    { name: 'General Settings',       icon: 'fa-cog',                    title: 'General Settings',       pageStatus: 'active' },
    'pricing-discount.html':   { name: 'System Settings',        icon: 'fa-cog',                    title: 'System Settings',        pageStatus: 'active' },
    'wallet.html':             { name: 'Wallet',                 icon: 'fa-wallet',                 title: 'Wallet',                 pageStatus: 'active' },
    'waived-pc.html':          { name: 'PC Waived Charges',      icon: 'fa-chart-line',             title: 'PC Waived Charges',      pageStatus: 'active' },
    'pc-documentation.html':   { name: 'PC Documentation',       icon: 'fa-book',                   title: 'PC Documentation',       pageStatus: 'active' },
    'manage-notifications.html': { name: 'Manage Notifications', icon: 'fa-bell',                   title: 'Manage Notifications',   pageStatus: 'active' },
    'order-history.html':      { name: 'Order History',          icon: 'fa-history',                title: 'Order History',          pageStatus: 'active' },
    'about.html':              { name: 'About Us',               icon: 'fa-info-circle',            title: 'About Us',               pageStatus: 'active' },
    'contact.html':            { name: 'Contact Support',        icon: 'fa-headset',                title: 'Contact Support',        pageStatus: 'active' },
    'profile.html':            { name: 'My Profile',             icon: 'fa-user',                   title: 'My Profile',             pageStatus: 'active' },
    'login.html':              { name: 'Login',                  icon: 'fa-sign-in-alt',            title: 'Login',                  pageStatus: 'active' }
  };

  const PAGE_LIST = Object.keys(PAGE_DATA).sort();

  function getPageStatus(link) {
    const page = PAGE_DATA[link];
    return (page && page.pageStatus) || 'active';
  }
  function getPageStatusMeta(status) {
    return PAGE_STATUSES.find(s => s.value === status) || PAGE_STATUSES[0];
  }

  // ---------- DEFAULT CONFIG ----------
  const DEFAULT_CONFIG = {

    // ─── MANAGEMENT (all 6 share the same rule) ────────────────
    'project manager, project viewer, admin, manager, ceo, general manager': [
      { id: 'reports', icon: 'fa-chart-column', label: 'Reports', tabs: [
          { name: 'Reports', icon: 'fa-chart-pie', link: 'reports.html', title: 'Reports', order: 1 ,
            permissions: {
                      'project viewer':  { view: true, add: false, update: false, delete: false },
                      'admin': { view: true, add: false, update: false, delete: false },
                      'manager': { view: true, add: false, update: false, delete: false },
                      'ceo': { view: true, add: false, update: false, delete: false },
                      'general manager': { view: true, add: false, update: false, delete: false },
                      'project manager': { view: true, add: false, update: false, delete: false },
                    }
           },
           { name: 'Daily Reports', icon: 'fa-file-alt', link: 'daily-reports.html', title: 'Daily Reports', order: 2 ,
            permissions: {
                      'project viewer':  { view: true, add: false, update: false, delete: false },
                      'admin': { view: true, add: true, update: true, delete: true },
                      'manager': { view: true, add: true, update: true, delete: true },
                      'ceo': { view: true, add: true, update: true, delete: true },
                      'general manager': { view: true, add: true, update: true, delete: true },
                      'project manager': { view: true, add: true, update: true, delete: true },
                    }
           },
          { name: 'Monthly Reports', icon: 'fa-calendar-days', link: 'monthly-reports.html', title: 'Monthly Reports', order: 3 ,
            permissions: {
                      'project viewer':  { view: true, add: false, update: false, delete: false },
                      'admin': { view: true, add: true, update: true, delete: true },
                      'manager': { view: true, add: true, update: true, delete: true },
                      'ceo': { view: true, add: true, update: true, delete: true },
                      'general manager': { view: true, add: true, update: true, delete: true },
                      'project manager': { view: true, add: true, update: true, delete: true },
                    }
           },
          { name: 'Annually Reports', icon: 'fa-calendar', link: 'annually-reports.html', title: 'Annually Reports', order: 4 ,
            permissions: {
                      'project viewer':  { view: true, add: false, update: false, delete: false },
                      'admin': { view: true, add: true, update: true, delete: true },
                      'manager': { view: true, add: true, update: true, delete: true },
                      'ceo': { view: true, add: true, update: true, delete: true },
                      'general manager': { view: true, add: true, update: true, delete: true },
                      'project manager': { view: true, add: true, update: true, delete: true },
                    }
           },
           { name: 'Activities Checkout', icon: 'fa-list-check', link: 'activities-checkout.html', title: 'Activities Checkout', order: 5,
            permissions: {
              'project viewer': { view: true, add: false, update: false, delete: false },
              'admin': { view: true, add: true, update: true, delete: false },
              'manager': { view: true, add: true, update: true, delete: false },
              'ceo': { view: true, add: true, update: true, delete: false },
              'general manager': { view: true, add: false, update: false, delete: false },
              'project manager': { view: true, add: true, update: true, delete: false }
            }
          },
            ] },

      { id: 'sales_management', icon: 'fa-cart-flatbed', label: 'Sales', tabs: [
          { name: 'Sales',              icon: 'fa-chart-line', link: 'sales.html',              title: 'Sales',              order: 1, 
          permissions: {
                      'project viewer':  { view: true, add: false, update: false, delete: false },
                      'admin': { view: true, add: true,  update: true,  delete: true  },
                      'manager': { view: true, add: true,  update: true,  delete: true  },
                      'ceo': { view: true, add: false, update: false, delete: false },
                      'general manager': { view: true, add: false, update: false, delete: false },
                      'project manager': { view: true, add: true,  update: true,  delete: true  },
                    }  
          },
          { name: 'Sales Transactions', icon: 'fa-history',    link: 'sales-transactions.html', title: 'Sales Transactions', order: 2,
            permissions: {
                      'project viewer':  { view: true, add: false, update: false, delete: false },
                      'admin': { view: true, add: false, update: false, delete: false },
                      'manager': { view: true, add: false, update: false, delete: false },
                      'ceo': { view: true, add: false, update: false, delete: false },
                      'general manager': { view: true, add: false, update: false, delete: false },
                      'project manager': { view: true, add: false, update: false, delete: false },
                    }
           },
           { name: 'Section Sales', icon: 'fa-cash-register', link: 'section-sales.html', title: 'Section Sales', order: 3,
            permissions: {
                      'project viewer':  { view: false, add: false, update: false, delete: false },
                      'admin': { view: true, add: true, update: false, delete: false },
                      'manager': { view: true, add: true, update: false, delete: false },
                      'ceo': { view: false, add: false, update: false, delete: false },
                      'general manager': { view: false, add: false, update: false, delete: false },
                      'project manager': { view: true, add: true, update: false, delete: false }
                    }
          },
           { name: 'Daily Balance', icon: 'fa-balance-scale', link: 'daily-balance.html', title: 'Daily Balance', order: 4,
            permissions: {
                      'project viewer':  { view: true, add: false, update: false, delete: false },
                      'admin': { view: true, add: true, update: false, delete: false },
                      'manager': { view: true, add: true, update: false, delete: false },
                      'ceo': { view: true, add: false, update: false, delete: false },
                      'general manager': { view: true, add: false, update: false, delete: false },
                      'project manager': { view: true, add: true, update: false, delete: false }
                    }
          },
        ] },

      { id: 'stock_management', icon: 'fa-boxes-alt', label: 'Stock', tabs: [ 
        { name: 'Stock Management',   icon: 'fa-boxes',                link: 'stock-management.html',   title: 'Stock Management',   order: 1,
            permissions: {
                      'project viewer':  { view: true, add: false, update: false, delete: false },
                      'admin': { view: true, add: true,  update: true,  delete: true  },
                      'manager': { view: true, add: true,  update: true,  delete: true  },
                      'ceo': { view: true, add: true, update: true, delete: true },
                      'general manager': { view: true, add: true, update: true, delete: true },
                      'project manager': { view: true, add: true,  update: true,  delete: true  },
                    }
           },
          { name: 'Stock History',      icon: 'fa-history',              link: 'stock-history.html',      title: 'Stock History',      order: 2,
            permissions: {
                      'project viewer':  { view: true, add: false, update: false, delete: false },
                      'admin': { view: true, add: false, update: true, delete: false },
                      'manager': { view: true, add: false, update: true, delete: false },
                      'ceo': { view: true, add: false, update: false, delete: false },
                      'general manager': { view: true, add: false, update: true, delete: false },
                      'project manager': { view: true, add: false, update: true, delete: false },
                    }
           },
          { name: 'Confirm Stock', icon: 'fa-clipboard-check',              link: 'confirm-stock.html', title: 'Confirm Stock', order: 3,
            permissions: {
                      'project viewer':  { view: true, add: false, update: false, delete: false },
                      'admin': { view: true, add: false, update: false, delete: false },
                      'manager': { view: true, add: false, update: true, delete: false },
                      'ceo': { view: true, add: false, update: false, delete: false },
                      'general manager': { view: true, add: false, update: false, delete: false },
                      'project manager': { view: true, add: false, update: true, delete: false },
                    }
           },
           { name: 'Product Management', icon: 'fa-cubes',                link: 'product-management.html', title: 'Product Management', order: 4,
            permissions: {
                      'project viewer':  { view: true, add: false, update: false, delete: false },
                      'admin': { view: true, add: true,  update: true,  delete: true  },
                      'manager': { view: true, add: true,  update: true,  delete: true  },
                      'ceo': { view: true, add: true, update: true, delete: true },
                      'general manager': { view: true, add: true, update: true, delete: true },
                      'project manager': { view: true, add: true,  update: true,  delete: true  },
                    }
           },
           { name: 'Stock Overview', icon: 'fa-cubes',                link: 'stock-overview.html', title: 'Stock Overview', order: 5,
            permissions: {
                      'project viewer':  { view: true, add: false, update: false, delete: false },
                      'admin': { view: true, add: true,  update: true,  delete: true  },
                      'manager': { view: true, add: true,  update: true,  delete: true  },
                      'ceo': { view: true, add: true, update: true, delete: true },
                      'general manager': { view: true, add: true, update: true, delete: true },
                      'project manager': { view: true, add: true,  update: true,  delete: true  },
                    }
           },
           { name: 'Import Stock Movements', icon: 'fa-file-import',                link: 'import-stock-movements.html', title: 'Import Stock Movements', order: 6,
            permissions: {
                      'project viewer':  { view: true, add: false, update: false, delete: false },
                      'admin': { view: false, add: false,  update: false,  delete: false  },
                      'manager': { view: false, add: false,  update: false,  delete: false  },
                      'ceo': { view: false, add: false, update: false, delete: false },
                      'general manager': { view: false, add: false, update: false, delete: false },
                      'project manager': { view: true, add: true,  update: true,  delete: true  },
                    }
           },
        ] },

      { id: 'finance', icon: 'fa-money-bill-transfer', label: 'Finance', tabs: [
        { name: 'Balance Sheet', icon: 'fa-balance-scale', link: 'balance-sheet.html', title: 'Balance Sheet', order: 1 ,
            permissions: {
                      'project viewer':  { view: true, add: false, update: false, delete: false },
                      'admin': { view: true, add: true, update: true, delete: true },
                      'manager': { view: true, add: true, update: true, delete: true },
                      'ceo': { view: true, add: true, update: true, delete: true },
                      'general manager': { view: true, add: true, update: true, delete: true },
                      'project manager': { view: true, add: true, update: true, delete: true },
                    }
           },  
          { name: 'Finance', icon: 'fa-money-bill-transfer', link: 'finance.html', title: 'Finance', order: 2,
            permissions: {
              'project viewer': { view: true, add: false, update: false, delete: false },
              'admin': { view: true, add: true, update: true, delete: false },
              'manager': { view: true, add: true, update: true, delete: false },
              'ceo': { view: true, add: false, update: false, delete: false },
              'general manager': { view: true, add: false, update: false, delete: false },
              'project manager': { view: true, add: true, update: true, delete: false }
            }
          },
          { name: 'Finance Transactions', icon: 'fa-receipt', link: 'finance-transactions.html', title: 'Finance Transactions', order: 3,
            permissions: {
              'project viewer': { view: true, add: false, update: false, delete: false },
              'admin': { view: true, add: false, update: false, delete: false },
              'manager': { view: true, add: false, update: false, delete: false },
              'ceo': { view: true, add: false, update: false, delete: false },
              'general manager': { view: true, add: false, update: false, delete: false },
              'project manager': { view: true, add: false, update: false, delete: false }
            }
          }
      ] },

      { id: 'customers_management', icon: 'fa-users-line', label: 'Customers', tabs: [
          { name: 'Manage Customer', icon: 'fa-user-edit', link: 'manage-customers.html', title: 'Manage Customers', order: 1,
            permissions: {
                      'project viewer':  { view: true, add: false, update: false, delete: false },
                      'admin': { view: true, add: true,  update: true,  delete: true  },
                      'manager': { view: true, add: true,  update: true,  delete: true  },
                      'ceo': { view: true, add: true, update: true, delete: true },
                      'general manager': { view: true, add: true, update: true, delete: true },
                      'project manager': { view: true, add: true,  update: true,  delete: true  },
                    }
           },
        ] },

      { id: 'users_management', icon: 'fa-users', label: 'Users', tabs: [
          { name: 'Manage User',    icon: 'fa-user-edit',   link: 'manage-users.html',   title: 'Manage Users',    order: 1,
            permissions: {
                      'project viewer':  { view: true, add: false, update: false, delete: false },
                      'admin': { view: true, add: true,  update: true,  delete: true  },
                      'manager': { view: true, add: true,  update: true,  delete: true  },
                      'ceo': { view: true, add: true, update: true, delete: true },
                      'general manager': { view: true, add: true, update: true, delete: true },
                      'project manager': { view: true, add: true,  update: true,  delete: true  },
                    }
           },
          { name: 'Users Settings', icon: 'fa-user-cog',    link: 'users-settings.html', title: 'Users Settings',  order: 2,
            permissions: {
                      'project viewer':  { view: true, add: false, update: false, delete: false },
                      'admin': { view: true, add: true,  update: true,  delete: true  },
                      'manager': { view: true, add: true,  update: true,  delete: true  },
                      'ceo': { view: true, add: true, update: true, delete: true },
                      'general manager': { view: true, add: true, update: true, delete: true },
                      'project manager': { view: true, add: true,  update: true,  delete: true  },
                    }
           },
          { name: 'Attendance', icon: 'fa-calendar-check',    link: 'attendance.html', title: 'Attendance',  order: 3,
            permissions: {
                      'project viewer':  { view: true, add: false, update: false, delete: false },
                      'admin': { view: true, add: true,  update: true,  delete: true  },
                      'manager': { view: true, add: true,  update: true,  delete: true  },
                      'ceo': { view: true, add: false,  update: false,  delete: false },
                      'general manager': { view: true, add: false,  update: false,  delete: false },
                      'project manager': { view: true, add: true,  update: true,  delete: true  },
                    }
           },
          { name: 'Login History', icon: 'fa-user-clock',    link: 'login-history.html', title: 'Login History',  order: 4,
            permissions: {
                      'project viewer':  { view: true, add: false, update: false, delete: false },
                      'admin': { view: true, add: true,  update: true,  delete: true  },
                      'manager': { view: true, add: false,  update: false,  delete: false  },
                      'ceo': { view: true, add: false,  update: false,  delete: false },
                      'general manager': { view: true, add: false,  update: false,  delete: false },
                      'project manager': { view: true, add: false,  update: false,  delete: false  },
                    }
           },
          { name: 'Create User',    icon: 'fa-user-plus',   link: 'create-user.html',    title: 'Create User',     order: 5,
            permissions: {
                      'project viewer':  { view: true, add: false, update: false, delete: false },
                      'admin': { view: true, add: true,  update: true,  delete: true  },
                      'manager': { view: true, add: true,  update: true,  delete: true  },
                      'ceo': { view: true, add: true, update: true, delete: true },
                      'general manager': { view: true, add: true, update: true, delete: true },
                      'project manager': { view: true, add: true,  update: true,  delete: true  },
                    }
           },
          { name: 'Track User',     icon: 'fa-user-search', link: 'track-users.html',    title: 'Track User',      order: 6,
            permissions: {
                      'project viewer':  { view: true, add: false, update: false, delete: false },
                      'admin': { view: true, add: true,  update: true,  delete: true  },
                      'manager': { view: true, add: true,  update: true,  delete: true  },
                      'ceo': { view: true, add: true, update: true, delete: true },
                      'general manager': { view: true, add: true, update: true, delete: true },
                      'project manager': { view: true, add: true,  update: true,  delete: true  },
                    }
           },
          { name: 'Transfer User',     icon: 'fa-user-friends', link: 'transfer-users.html',    title: 'Transfer User',      order: 7,
            permissions: {
                      'project viewer':  { view: true, add: false, update: false, delete: false },
                      'admin': { view: true, add: false,  update: false,  delete: false  },
                      'manager': { view: false, add: false,  update: false,  delete: false  },
                      'ceo': { view: true, add: false, add: false,  update: false,  delete: false },
                      'general manager': { view: false, add: false,  update: false,  delete: false },
                      'project manager': { view: true, add: true,  update: true,  delete: true  },
                    }
           }
        ] },

      { id: 'others', icon: 'fa-folder-tree', label: 'Others', tabs: [
           { name: 'Suppliers Management',     icon: 'fa-truck-loading',        link: 'manage-suppliers.html',      title: 'Suppliers Management',     order: 1,
            permissions: {
                      'project viewer':  { view: true, add: false, update: false, delete: false },
                      'admin': { view: true, add: true,  update: true,  delete: true  },
                      'manager': { view: true, add: true,  update: true,  delete: true  },
                      'ceo': { view: true, add: true, update: true, delete: true },
                      'general manager': { view: true, add: true, update: true, delete: true },
                      'project manager': { view: true, add: true,  update: true,  delete: true  },
                    }
           },
           { name: 'Sections Management',     icon: 'fa-layer-group',        link: 'manage-sections.html',      title: 'Sections Management',     order: 2,
            permissions: {
                      'project viewer':  { view: true, add: false, update: false, delete: false },
                      'admin': { view: true, add: true,  update: true,  delete: true  },
                      'manager': { view: true, add: true,  update: true,  delete: true  },
                      'ceo': { view: true, add: true, update: true, delete: true },
                      'general manager': { view: true, add: true, update: true, delete: true },
                      'project manager': { view: true, add: true,  update: true,  delete: true  },
                    }
           },
           { name: 'Section Product Sync',     icon: 'fa-sync',        link: 'section-product-sync.html',      title: 'Section Product Sync',     order: 3,
            permissions: {
                      'project viewer':  { view: true, add: false, update: false, delete: false },
                      'admin': { view: true, add: true,  update: true,  delete: true  },
                      'manager': { view: false, add: false,  update: false,  delete: false  },
                      'ceo': { view: false, add: false, update: false, delete: false },
                      'general manager': { view: false, add: false, update: false, delete: false },
                      'project manager': { view: true, add: true,  update: true,  delete: true  },
                    }
           },
          { name: 'General Settings',     icon: 'fa-cog',        link: 'general-setting.html',      title: 'General Settings',     order: 4,
            permissions: {
                      'project viewer':  { view: true, add: false, update: false, delete: false },
                      'admin': { view: true, add: true,  update: true,  delete: true  },
                      'manager': { view: true, add: true,  update: true,  delete: true  },
                      'ceo': { view: true, add: true, update: true, delete: true },
                      'general manager': { view: true, add: true, update: true, delete: true },
                      'project manager': { view: true, add: true,  update: true,  delete: true  },
                    }
           },
          { name: 'Manage Notifications', icon: 'fa-bell',       link: 'manage-notifications.html', title: 'Manage Notifications', order: 5,
            permissions: {
                      'project viewer':  { view: true, add: false, update: false, delete: false },
                      'admin': { view: true, add: true,  update: true,  delete: true  },
                      'manager': { view: true, add: true,  update: true,  delete: true  },
                      'ceo': { view: true, add: true, update: true, delete: true },
                      'general manager': { view: true, add: true, update: true, delete: true },
                      'project manager': { view: true, add: true,  update: true,  delete: true  },
                    }
           },
           { name: 'Menu Management',     icon: 'fa-bars',        link: 'menu-management.html',      title: 'Menu Management',     order: 6,
            permissions: {
                      'project viewer':  { view: true, add: false, update: false, delete: false },
                      'admin': { view: true, add: false,  update: false,  delete: false  },
                      'manager': { view: false, add: false,  update: false,  delete: false  },
                      'ceo': { view: false, add: false,  update: false,  delete: false  },
                      'general manager': { view: false, add: false,  update: false,  delete: false  },
                      'project manager': { view: true, add: true,  update: true,  delete: true  },
                    }
           },
        ] }
    ],

    // ─── SALES MANAGER ────────────────────────────────────────
    'sales manager': [
      { id: 'bottom_sales', icon: 'fa-chart-line', label: 'Sales', tabs: [
          { name: 'Sales',              icon: 'fa-chart-line', link: 'minor-sales.html',              title: 'Sales',              order: 1,
            permissions: { 'sales manager': { view: true, add: true,  update: true,  delete: true  } }
           },
          { name: 'Sales Transactions', icon: 'fa-history',    link: 'sales-transactions.html', title: 'Sales Transactions', order: 2,
            permissions: { 'sales manager': { view: true, add: true,  update: true,  delete: true  } }
           },
          { name: 'Daily Sales',        icon: 'fa-chart-line', link: 'daily-sales.html',        title: 'Daily Sales',        order: 3,
            permissions: { 'sales manager': { view: true, add: true,  update: true,  delete: true  } }
           },
        ] },
      
      { id: 'bottom_attendance', icon: 'fa-calendar-check', label: 'Attendance', tabs: [
          { name: 'Attendance',        icon: 'fa-calendar-check', link: 'attendance.html',        title: 'Attendance',        order: 1,
            permissions: { 'sales manager': { view: true, add: false,  update: false,  delete: false  } }
           },
        ] },
      { id: 'bottom_general', icon: 'fa-globe', label: 'General', tabs: [
          { name: 'About Us',        icon: 'fa-info-circle', link: 'about.html',   title: 'About Us',        order: 1,
            permissions: { 'sales manager': { view: true, add: true,  update: true,  delete: true  } }
           },
          { name: 'Contact Support', icon: 'fa-headset',     link: 'contact.html', title: 'Contact Support', order: 2,
            permissions: { 'sales manager': { view: true, add: true,  update: true,  delete: true  } }
           }
        ] },
      { id: 'bottom_account', icon: 'fa-user-circle', label: 'Account', tabs: [
          { name: 'My Profile', icon: 'fa-user', link: 'profile.html', title: 'My Profile', order: 1,
            permissions: { 'sales manager': { view: true, add: true,  update: true,  delete: true  } }
           }
        ] }
    ],

    // ─── CUSTOMER ─────────────────────────────────────────────
    'customer': [
      { id: 'bottom_quick', icon: 'fa-bolt', label: 'Quick Actions', tabs: [
          { name: 'Dashboard',   icon: 'fa-tachometer-alt', link: 'index.html',     title: 'Dashboard',   order: 1,
            permissions: { 'customer': { view: true, add: true,  update: true,  delete: true  } }
           },
          { name: 'Place Order', icon: 'fa-shopping-cart',  link: 'orders.html',    title: 'Place Order', order: 2,
            permissions: { 'customer': { view: true, add: true,  update: true,  delete: true  } }
           },
          { name: 'Live Chat',   icon: 'fa-comments',       link: 'chat-list.html', title: 'Live Chat',   order: 3,
            permissions: { 'customer': { view: true, add: true,  update: true,  delete: true  } }
           }
        ] },
      { id: 'bottom_customer', icon: 'fa-user', label: 'Customer', tabs: [
          { name: 'Order History', icon: 'fa-history', link: 'order-history.html', title: 'Order History', order: 1,
            permissions: { 'customer': { view: true, add: true,  update: true,  delete: true  } }
           }
        ] },
      { id: 'bottom_general', icon: 'fa-globe', label: 'General', tabs: [
          { name: 'About Us',        icon: 'fa-info-circle', link: 'about.html',   title: 'About Us',        order: 1,
            permissions: { 'customer': { view: true, add: true,  update: true,  delete: true  } }
           },
          { name: 'Contact Support', icon: 'fa-headset',     link: 'contact.html', title: 'Contact Support', order: 2,
            permissions: { 'customer': { view: true, add: true,  update: true,  delete: true  } }
           }
        ] },
      { id: 'bottom_account', icon: 'fa-user-circle', label: 'Account', tabs: [
          { name: 'My Profile', icon: 'fa-user', link: 'profile.html', title: 'My Profile', order: 1,
            permissions: { 'customer': { view: true, add: true,  update: true,  delete: true  } }
           }
        ] }
    ]
  };

  // ---------- DEFAULT NAVIGATION ----------
  const DEFAULT_NAVIGATION = {
    general: [
      { id: 'general', label: 'General', items: [
          { icon: 'fa-info-circle', text: 'About Us',        href: 'about.html' },
          { icon: 'fa-headset',     text: 'Contact Support', href: 'contact.html' }
        ] }
    ],
    'project manager, project viewer, admin, manager, ceo, general manager': [
      { id: 'administration', label: 'Administration', items: [
          { icon: 'fa-cog',        text: 'General Settings',  href: 'general-setting.html' },
          { icon: 'fa-cog',        text: 'System Settings',   href: 'pricing-discount.html' },
          { icon: 'fa-wallet',     text: 'Wallet',            href: 'wallet.html' },
          { icon: 'fa-chart-line', text: 'PC Waived Charges', href: 'waived-pc.html' },
          { icon: 'fa-book',       text: 'PC Documentation',  href: 'pc-documentation.html' },
          { icon: 'fa-globe',       text: 'PC Panel',  href: 'https://cpanel.powersoft1.site' }
        ] }
    ],
    'sales manager': [
      { id: 'quick-actions', label: 'Quick Actions', items: [
          { icon: 'fa-tachometer-alt', text: 'Dashboard',   href: 'index.html' },
          { icon: 'fa-shopping-cart',  text: 'Place Order', href: 'orders.html' },
          { icon: 'fa-comments',       text: 'Live Chat',   href: 'chat-list.html' }
        ] },
      { id: 'sales_manager', label: 'Sales Manager', items: [
          { icon: 'fa-chart-line', text: 'Sales Management', href: 'sales-tab.html' }
        ] }
    ],
    'customer': [
      { id: 'quick-actions', label: 'Quick Actions', items: [
          { icon: 'fa-tachometer-alt', text: 'Dashboard',   href: 'index.html' },
          { icon: 'fa-shopping-cart',  text: 'Place Order', href: 'orders.html' },
          { icon: 'fa-comments',       text: 'Live Chat',   href: 'chat-list.html' }
        ] },
      { id: 'customer', label: 'Customer', items: [
          { icon: 'fa-history', text: 'Order History', href: 'order-history.html' }
        ] }
    ]
  };

  window.MENU_DATA = {
    PAGE_DATA,
    PAGE_LIST,
    PAGE_STATUSES,
    DEFAULT_MANAGEMENT_ROLES,
    DEFAULT_CONFIG,
    DEFAULT_NAVIGATION,
    getPageStatus,
    getPageStatusMeta
  };
})();
