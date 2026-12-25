// ============================================================
// js/db-paths.js
// ------------------------------------------------------------
// Central registry of ALL database paths for THIS project.
//
// SCHEMA
// ------
// Software root (shared refs — under softwares/{softwareId}):
//   softwares/{softwareId}/users/{uid}
//   softwares/{softwareId}/login_history/{id}
//   softwares/{softwareId}/notices/{id}
//   softwares/{softwareId}/activationCodes/{id}
//   softwares/{softwareId}/system/subscription            (fixed doc)
//   softwares/{softwareId}/system/{id}
//   softwares/{softwareId}/settings/{id}
//   softwares/{softwareId}/settings/activationCode        (fixed doc)
//   softwares/{softwareId}/system_config/{id}
//   softwares/{softwareId}/system_config/menu_config      (fixed doc)
//   softwares/{softwareId}/system_config/navigation_config(fixed doc)
//
// Section-scoped database (per-section, per-project):
//   softwares/{softwareId}/sections/{section}/database1/…
//
//   database1 has FIXED WRAPPER DOCUMENTS, each containing a
//   subcollection of entries. This is the only way to get
//   nested collections in Firestore (subcollections must live
//   under a document, never under a collection).
//
//   database1/dailySales/entries/{YYYY-MM-DD}
//   database1/dailyReturns/entries/{autoId}
//   database1/stockAllocationLogs/entries/{autoId}
//   database1/inventory/{products,categories,labels,
//                        stock_movements,stock_allocations,
//                        stock_stats,stock_allocation_stats}
//   database1/sales/sale_transactions/{id}
//   database1/finance/summary/{businessDate}
//   database1/finance/transactions/{id}
//   database1/orders/orders/{id}
//   database1/customers/customers/{id}
//
// Rule of thumb for `type`:
//   • 'collection'  → root collection under softwares/{sw}
//                     (or Firestore root if useSoftwarePath is false).
//                     ONLY used for the fixed root refs listed above.
//   • 'doc'         → document whose parent is a collection
//                     (including `__database1__` — the database1 collection)
//   • 'subcol'      → collection whose parent is a document
//   • 'subdoc'      → document whose parent is a collection (nested)
// ============================================================

(function () {
    'use strict';

    // ============================================================
    // CONFIGURATION
    // ============================================================
    var CONFIG = {
        useSoftwarePath: true
    };

    // ============================================================
    // PATH DEFINITIONS
    // ============================================================
    var paths = {

        // ========================================================
        // 1. USER MANAGEMENT (root — under softwares/{softwareId})
        //    SHARED — DO NOT MOVE
        // ========================================================
        users: {
            type: 'collection',
            name: 'users',
            getter: 'getUsers'
        },
        user: {
            type: 'doc',
            parent: 'users',
            getter: 'getUser'
        },
        loginHistory: {
            type: 'collection',
            name: 'login_history',
            getter: 'getLoginHistory'
        },
        loginHistoryEntry: {
            type: 'doc',
            parent: 'loginHistory',
            getter: 'getLoginHistoryEntry'
        },
        activationCodes: {
            type: 'collection',
            name: 'activationCodes',
            getter: 'getActivationCodes'
        },
        activationCode: {
            type: 'doc',
            parent: 'activationCodes',
            getter: 'getActivationCode'
        },

        // ========================================================
        // 1b. SECTIONS (root — under softwares/{softwareId})
        //     Use software path so each project has its own
        // ========================================================
        sections: {
            type: 'collection',
            name: 'sections',
            getter: 'getSections'
        },
        section: {
            type: 'doc',
            parent: 'sections',
            getter: 'getSection'
        },

        // ========================================================
        // 2. SYSTEM & SETTINGS (root — shared)
        // ========================================================
        system: {
            type: 'collection',
            name: 'system',
            getter: 'getSystemCollection'
        },
        subscription: {
            type: 'doc',
            parent: 'system',
            fixedId: 'subscription',
            getter: 'getSubscription'
        },
        systemDoc: {
            type: 'doc',
            parent: 'system',
            getter: 'getSystemDoc'
        },
        settings: {
            type: 'collection',
            name: 'settings',
            getter: 'getSettings'
        },
        setting: {
            type: 'doc',
            parent: 'settings',
            getter: 'getSetting'
        },
        activationSecret: {
            type: 'doc',
            parent: 'settings',
            fixedId: 'activationCode',
            getter: 'getActivationSecret'
        },
        systemConfigs: {
            type: 'collection',
            name: 'system_config',
            getter: 'getSystemConfigs'
        },
        systemConfig: {
            type: 'doc',
            parent: 'systemConfigs',
            getter: 'getSystemConfig'
        },
        menuConfig: {
            type: 'doc',
            parent: 'systemConfigs',
            fixedId: 'menu_config',
            getter: 'getMenuConfig'
        },
        navConfig: {
            type: 'doc',
            parent: 'systemConfigs',
            fixedId: 'navigation_config',
            getter: 'getNavConfig'
        },

        // ========================================================
        // 3. NOTICES (root — shared)
        // ========================================================
        notices: {
            type: 'collection',
            name: 'notices',
            getter: 'getNotices'
        },
        notice: {
            type: 'doc',
            parent: 'notices',
            getter: 'getNotice'
        },

                // ========================================================
        // 3b. ATTENDANCE (root — shared)
        // ========================================================
        attendance: {
            type: 'collection',
            name: 'attendance',
            getter: 'getAttendance'
        },
        attendanceRecord: {
            type: 'doc',
            parent: 'attendance',
            getter: 'getAttendanceRecord'
        },

        // ========================================================
        // 4. SOFTWARES (root — top-level metadata collection)
        // ========================================================
        softwares: {
            type: 'collection',
            name: 'softwares',
            getter: 'getSoftwares'
        },
        software: {
            type: 'doc',
            parent: 'softwares',
            getter: 'getSoftware'
        },

        // ========================================================
        // 5. DAILY SALES (section-scoped — under database1)
        //    database1/dailySales/entries/{YYYY-MM-DD}
        //    Each entry document contains:
        //      {
        //        date: 'YYYY-MM-DD',
        //        createdAt,
        //        lastUpdated,
        //        allocations: {
        //          {managerId}: {
        //            products: {
        //              {productId}IN, {productId}OUT, {productId}Balance,
        //              ...
        //            },
        //            updatedAt
        //          }
        //        }
        //      }
        // ========================================================
        dailySalesDoc: {
            type: 'doc',
            parent: '__database1__',
            fixedId: 'dailySales',
            getter: 'getDailySalesDoc'
        },
        dailySales: {
            type: 'subcol',
            name: 'entries',
            parent: 'dailySalesDoc',
            getter: 'getDailySales'
        },
        dailySale: {
            type: 'subdoc',
            parent: 'dailySales',
            getter: 'getDailySale'
        },

        // ========================================================
        // 6. DAILY RETURNS (section-scoped — under database1)
        //    database1/dailyReturns/entries/{autoId}
        //    Each entry document contains:
        //      {
        //        userId, userFullName, userEmail, userRole,
        //        date,
        //        balances: { [productId]: { productName, network,
        //                                   in, out, balance } },
        //        submittedAt,
        //        status: 'completed' | 'transferred',
        //        transferredTo, transferredToName,
        //        transferredToEmail, transferredAt
        //      }
        // ========================================================
        dailyReturnsDoc: {
            type: 'doc',
            parent: '__database1__',
            fixedId: 'dailyReturns',
            getter: 'getDailyReturnsDoc'
        },
        dailyReturns: {
            type: 'subcol',
            name: 'entries',
            parent: 'dailyReturnsDoc',
            getter: 'getDailyReturns'
        },
        dailyReturn: {
            type: 'subdoc',
            parent: 'dailyReturns',
            getter: 'getDailyReturn'
        },

        // ========================================================
        // 7. STOCK ALLOCATION LOGS (section-scoped — under database1)
        //    database1/stockAllocationLogs/entries/{autoId}
        //    Append-only log of every stock allocation event.
        // ========================================================
        stockAllocationLogsDoc: {
            type: 'doc',
            parent: '__database1__',
            fixedId: 'stockAllocationLogs',
            getter: 'getStockAllocationLogsDoc'
        },
        stockAllocationLogs: {
            type: 'subcol',
            name: 'entries',
            parent: 'stockAllocationLogsDoc',
            getter: 'getStockAllocationLogs'
        },
        stockAllocationLog: {
            type: 'subdoc',
            parent: 'stockAllocationLogs',
            getter: 'getStockAllocationLog'
        },

        // ========================================================
        // 8. INVENTORY (section-scoped — under database1)
        //    database1/inventory/{products,categories,labels,...}
        // ========================================================
        inventoryDoc: {
            type: 'doc',
            parent: '__database1__',
            fixedId: 'inventory',
            getter: 'getInventoryDoc'
        },
        products: {
            type: 'subcol',
            name: 'products',
            parent: 'inventoryDoc',
            getter: 'getProducts'
        },
        product: {
            type: 'subdoc',
            parent: 'products',
            getter: 'getProduct'
        },
        categories: {
            type: 'subcol',
            name: 'categories',
            parent: 'inventoryDoc',
            getter: 'getCategories'
        },
        category: {
            type: 'subdoc',
            parent: 'categories',
            getter: 'getCategory'
        },
        labels: {
            type: 'subcol',
            name: 'labels',
            parent: 'inventoryDoc',
            getter: 'getLabels'
        },
        label: {
            type: 'subdoc',
            parent: 'labels',
            getter: 'getLabel'
        },
        stockMovements: {
            type: 'subcol',
            name: 'stock_movements',
            parent: 'inventoryDoc',
            getter: 'getStockMovements'
        },
        stockMovement: {
            type: 'subdoc',
            parent: 'stockMovements',
            getter: 'getStockMovement'
        },
        stockAllocations: {
            type: 'subcol',
            name: 'stock_allocations',
            parent: 'inventoryDoc',
            getter: 'getStockAllocations'
        },
        stockAllocation: {
            type: 'subdoc',
            parent: 'stockAllocations',
            getter: 'getStockAllocation'
        },
        stockStatsCollection: {
            type: 'subcol',
            name: 'stock_stats',
            parent: 'inventoryDoc',
            getter: 'getStockStatsCollection'
        },
        stockStatsDoc: {
            type: 'subdoc',
            parent: 'stockStatsCollection',
            fixedId: 'live',
            getter: 'getStockStats'
        },
        stockAllocationStatsCollection: {
            type: 'subcol',
            name: 'stock_allocation_stats',
            parent: 'inventoryDoc',
            getter: 'getStockAllocationStatsCollection'
        },
        stockAllocationStatsDoc: {
            type: 'subdoc',
            parent: 'stockAllocationStatsCollection',
            fixedId: 'live',
            getter: 'getStockAllocationStats'
        },

        // ========================================================
// 9. SALES (section-scoped — under database1)
//    database1/sales/sale_transactions/{id}
// ========================================================
salesDoc: {
    type: 'doc',
    parent: '__database1__',
    fixedId: 'sales',
    getter: 'getSalesDoc'
},
saleTransactions: {
    type: 'subcol',
    name: 'sale_transactions',
    parent: 'salesDoc',
    getter: 'getSaleTransactions'
},
saleTransaction: {
    type: 'subdoc',
    parent: 'saleTransactions',
    getter: 'getSaleTransaction'
},

    // ---- NEW: sales stats (single doc for all aggregations) ----
    salesStatsDoc: {
        type: 'subdoc',
        parent: 'salesStatsCollection',
        fixedId: 'live',
        getter: 'getSalesStats'
    },
    salesStatsCollection: {
        type: 'subcol',
        name: 'sales_stats',
        parent: 'salesDoc',
        getter: 'getSalesStatsCollection'
    },

    // ---- NEW: per-day sales stats (one doc per day) ----
    salesDailyStatsCollection: {
        type: 'subcol',
        name: 'sales_daily_stats',
        parent: 'salesDoc',
        getter: 'getSalesDailyStatsCollection'
    },
    salesDailyStats: {
        type: 'subdoc',
        parent: 'salesDailyStatsCollection',
        getter: 'getSalesDailyStats'
    },

    // ---- NEW: per-staff sales stats (one doc per user uid) ----
    salesStaffStatsCollection: {
        type: 'subcol',
        name: 'sales_staff_stats',
        parent: 'salesDoc',
        getter: 'getSalesStaffStatsCollection'
    },
    salesStaffStats: {
        type: 'subdoc',
        parent: 'salesStaffStatsCollection',
        getter: 'getSalesStaffStats'
    },

        // ========================================================
        // 12. BALANCE SHEET (section-scoped — under database1)
        //     database1/balanceSheet/entries/{YYYY-MM-DD}
        // ========================================================
        balanceSheetWrapper: {
            type: 'doc',
            parent: '__database1__',
            fixedId: 'balanceSheet',
            getter: 'getBalanceSheetWrapper'
        },
        balanceSheetCollection: {
            type: 'subcol',
            name: 'entries',
            parent: 'balanceSheetWrapper',
            getter: 'getBalanceSheetCollection'
        },
        balanceSheetDoc: {
            type: 'subdoc',
            parent: 'balanceSheetCollection',
            getter: 'getBalanceSheetDoc'
        },

        // ========================================================
        // FINANCE (section-scoped — under database1)
        //     database1/finance/summary/{businessDate}
        //     database1/finance/transactions/{id}
        // ========================================================
        financeDoc: {
            type: 'doc',
            parent: '__database1__',
            fixedId: 'finance',
            getter: 'getFinanceDoc'
        },
        financeSummaryCollection: {
            type: 'subcol',
            name: 'summary',
            parent: 'financeDoc',
            getter: 'getFinanceSummaryCollection'
        },
        financeSummary: {
            type: 'subdoc',
            parent: 'financeSummaryCollection',
            getter: 'getFinanceSummary'
        },
        financeTransactions: {
            type: 'subcol',
            name: 'transactions',
            parent: 'financeDoc',
            getter: 'getFinanceTransactions'
        },
        financeTransaction: {
            type: 'subdoc',
            parent: 'financeTransactions',
            getter: 'getFinanceTransaction'
        },
        financeCheckups: {
            type: 'subcol',
            name: 'daily_checkups',
            parent: 'financeDoc',
            getter: 'getFinanceCheckups'
        },
        financeCheckup: {
            type: 'subdoc',
            parent: 'financeCheckups',
            getter: 'getFinanceCheckup'
        },

        // ========================================================
        // 10. ORDERS (section-scoped — under database1)
        //     database1/orders/orders/{id}
        // ========================================================
        ordersDoc: {
            type: 'doc',
            parent: '__database1__',
            fixedId: 'orders',
            getter: 'getOrdersDoc'
        },
        orderItems: {
            type: 'subcol',
            name: 'orders',
            parent: 'ordersDoc',
            getter: 'getOrderItems'
        },
        orderItem: {
            type: 'subdoc',
            parent: 'orderItems',
            getter: 'getOrderItem'
        },

        // ========================================================
        // 11. CUSTOMERS (section-scoped — under database1)
        //     database1/customers/customers/{id}
        // ========================================================
        customersDoc: {
            type: 'doc',
            parent: '__database1__',
            fixedId: 'customers',
            getter: 'getCustomersDoc'
        },
        customers: {
            type: 'subcol',
            name: 'customers',
            parent: 'customersDoc',
            getter: 'getCustomers'
        },
        customer: {
            type: 'subdoc',
            parent: 'customers',
            getter: 'getCustomer'
        },

                // ========================================================
        // 12. SUPPLIERS (section-scoped — under database1)
        //     database1/suppliers/suppliers/{id}
        //     Each supplier doc:
        //       {
        //         id, name, phone, address, description, status,
        //         totalStockAdded, totalCostValue, totalSellingValue,
        //         purchaseCount, lastPurchaseAt,
        //         createdAt, createdBy, updatedAt, updatedBy
        //       }
        // ========================================================
        suppliersDoc: {
            type: 'doc',
            parent: '__database1__',
            fixedId: 'suppliers',
            getter: 'getSuppliersDoc'
        },
        suppliers: {
            type: 'subcol',
            name: 'suppliers',
            parent: 'suppliersDoc',
            getter: 'getSuppliers'
        },
        supplier: {
            type: 'subdoc',
            parent: 'suppliers',
            getter: 'getSupplier'
        },

        // ========================================================
        // 13. REPORTS (section-scoped — under database1)
        //     database1/reports/entries/{YYYY-MM-DD}
        //     database1/reports/monthly_entries/{YYYY-MM}
        //     database1/reports/annual_entries/{YYYY}
        // ========================================================
        dailyReportsDoc: {
            type: 'doc',
            parent: '__database1__',
            fixedId: 'reports',
            getter: 'getDailyReportsDoc'
        },
        dailyReports: {
            type: 'subcol',
            name: 'entries',
            parent: 'dailyReportsDoc',
            getter: 'getDailyReports'
        },
        dailyReport: {
            type: 'subdoc',
            parent: 'dailyReports',
            getter: 'getDailyReport'
        },
        monthlyReports: {
            type: 'subcol',
            name: 'monthly_entries',
            parent: 'dailyReportsDoc',
            getter: 'getMonthlyReports'
        },
        monthlyReport: {
            type: 'subdoc',
            parent: 'monthlyReports',
            getter: 'getMonthlyReport'
        },
        annualReports: {
            type: 'subcol',
            name: 'annual_entries',
            parent: 'dailyReportsDoc',
            getter: 'getAnnualReports'
        },
        annualReport: {
            type: 'subdoc',
            parent: 'annualReports',
            getter: 'getAnnualReport'
        }

    };

    // ============================================================
    // EXPORT
    // ============================================================
    window.DB_PATHS = {
        CONFIG: CONFIG,
        paths: paths
    };
})();