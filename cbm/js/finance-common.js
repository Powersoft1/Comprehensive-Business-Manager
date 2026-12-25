(function () {
    'use strict';

    function escapeHtml(value) {
        return String(value === null || value === undefined ? '' : value)
            .replace(/[&<>"']/g, function (character) {
                return {
                    '&': '&amp;',
                    '<': '&lt;',
                    '>': '&gt;',
                    '"': '&quot;',
                    "'": '&#39;'
                }[character];
            });
    }

    function formatCurrency(value) {
        const amount = Number(value);
        return new Intl.NumberFormat('en-NG', {
            style: 'currency',
            currency: 'NGN',
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        }).format(Number.isFinite(amount) ? amount : 0);
    }

    function getToday() {
        const today = new Date();
        return [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, '0'),
            String(today.getDate()).padStart(2, '0')
        ].join('-');
    }

    function expandRoles(config) {
        const expanded = {};
        Object.keys(config || {}).forEach(function (key) {
            const roles = key.split(',').map(function (role) { return role.trim(); }).filter(Boolean);
            roles.forEach(function (role) {
                expanded[role] = config[key];
            });
        });
        return expanded;
    }

    function findPagePermission(config, role, pageLink) {
        const tabs = (config[role] || []).reduce(function (all, group) {
            return all.concat(group.tabs || []);
        }, []);
        const page = tabs.find(function (tab) { return tab.link === pageLink; });
        return page && page.permissions ? page.permissions[role] || null : null;
    }

    function showGate(kind, title, message) {
        const loading = document.getElementById('finance-init-loading');
        const gate = document.getElementById('finance-gate');
        const content = document.getElementById('finance-content');
        if (loading) loading.style.display = 'none';
        if (content) content.style.display = 'none';
        if (!gate) return;
        gate.style.display = 'block';
        const icon = document.getElementById('finance-gate-icon');
        const heading = document.getElementById('finance-gate-title');
        const text = document.getElementById('finance-gate-message');
        if (icon) icon.innerHTML = kind === 'error'
            ? '<i class="fas fa-triangle-exclamation"></i>'
            : '<i class="fas fa-ban"></i>';
        if (heading) heading.textContent = title;
        if (text) text.textContent = message;
    }

    async function waitForDatabase() {
        const start = Date.now();
        while (Date.now() - start < 15000) {
            if (window.firebaseAuth && window.DB) return true;
            await new Promise(function (resolve) { setTimeout(resolve, 100); });
        }
        return false;
    }

    function getOfflineFirst(reference) {
        return reference.get({ source: 'cache' }).catch(function () {
            return reference.get();
        });
    }

    function getOfflineFirstDocument(reference) {
        return reference.get({ source: 'cache' }).then(function (snapshot) {
            if (snapshot.exists || !navigator.onLine) return snapshot;
            return reference.get();
        }).catch(function () {
            return reference.get();
        });
    }

    async function init(pageLink, options) {
        options = options || {};
        const pageName = options.pageName || 'finance page';
        const pageTitle = options.pageName
            ? pageName.charAt(0).toUpperCase() + pageName.slice(1)
            : 'Finance';
        const loading = document.getElementById('finance-init-loading');
        if (!await waitForDatabase()) {
            showGate('error', pageTitle + ' unavailable', 'Firebase did not initialize. Refresh the page and try again.');
            return null;
        }

        try {
            const required = ['getUser', 'getMenuConfig', 'getSetting', 'getFinanceSummary',
                'getFinanceTransactions', 'getFinanceTransaction', 'getFinanceCheckups',
                'getFinanceCheckup', 'serverTimestamp'];
            const missing = required.filter(function (name) { return typeof window.DB[name] !== 'function'; });
            if (missing.length) throw new Error('Missing database methods: ' + missing.join(', '));

            const user = await new Promise(function (resolve, reject) {
                let unsubscribe;
                unsubscribe = window.firebaseAuth.onAuthStateChanged(function (currentUser) {
                    if (unsubscribe) unsubscribe();
                    if (!currentUser) {
                        window.location.href = 'login.html';
                        resolve(null);
                    } else resolve(currentUser);
                }, reject);
            });
            if (!user) return null;

            let authData = {};
            try { authData = JSON.parse(localStorage.getItem('authData') || '{}'); } catch (error) {
                throw new Error('Your selected section could not be read. Sign in again.');
            }
            const section = authData.section || localStorage.getItem('selectedSection') || 'general';
            const softwareId = authData.softwareId || localStorage.getItem('selectedSoftwareId') || '_';
            const accessCacheKey = 'finance_access_cache_' + encodeURIComponent(softwareId) + '_' +
                encodeURIComponent(section) + '_' + encodeURIComponent(user.uid);
            const buildSession = function (access) {
                const userData = access.userData || {};
                const rawRole = String(userData.role || '').toLowerCase().trim();
                const sectionRoleKey = section.replace(/\s+/g, '').replace(/[^\w]/g, '').toLowerCase() + 'role';
                const role = rawRole && rawRole !== 'user'
                    ? rawRole.replace(/[_-]+/g, ' ')
                    : String(userData[sectionRoleKey] || 'user').toLowerCase().replace(/[_-]+/g, ' ').trim();
                const config = expandRoles(access.menuConfig || {});
                const permission = findPagePermission(config, role, pageLink);
                const pageStatus = (access.statuses || {})[pageLink] || 'active';
                if (!permission || !permission.view) {
                    showGate('error', 'Could not open ' + pageName, 'This page is not enabled for your role in Menu Manager.');
                    return null;
                }
                if (pageStatus !== 'active') {
                    showGate('error', 'Could not open ' + pageName, 'This page is currently ' + pageStatus + '. Contact an administrator.');
                    return null;
                }
                const canEdit = permission.add === true || permission.update === true;
                const badge = document.getElementById('finance-role-badge');
                if (badge) badge.textContent = role;
                const readonlyBanner = document.getElementById('finance-readonly-banner');
                if (readonlyBanner) readonlyBanner.style.display = canEdit ? 'none' : 'flex';
                if (loading) loading.style.display = 'none';
                const gate = document.getElementById('finance-gate');
                if (gate) gate.style.display = 'none';
                const content = document.getElementById('finance-content');
                if (content) content.style.display = 'block';
                return { user: user, userData: userData, role: role, permission: permission, canEdit: canEdit };
            };
            if (options.offlineFirst) {
                let cachedAccess = null;
                try {
                    const cached = localStorage.getItem(accessCacheKey);
                    cachedAccess = cached ? JSON.parse(cached) : null;
                } catch (error) {
                    console.warn('[Finance] Could not read saved access settings:', error);
                }
                if (cachedAccess && cachedAccess.userData && cachedAccess.menuConfig && cachedAccess.statuses) {
                    const cachedSession = buildSession(cachedAccess);
                    if (cachedSession && typeof options.onAccessRefresh === 'function') {
                        options.onAccessRefresh(cachedSession);
                    }
                    if (navigator.onLine && cachedSession) {
                        Promise.all([
                            window.DB.getUser(user.uid).get({ source: 'server' }),
                            window.DB.getMenuConfig().get({ source: 'server' }),
                            window.DB.getSetting('pageStatuses').get({ source: 'server' })
                        ]).then(function (results) {
                            if (!results[0].exists) {
                                showGate('error', 'Could not open ' + pageName, 'Your user profile could not be found.');
                                if (typeof options.onAccessRefresh === 'function') options.onAccessRefresh(null);
                                return;
                            }
                            const access = {
                                userData: results[0].data() || {},
                                menuConfig: results[1].exists
                                    ? expandRoles((results[1].data() || {}).config || {})
                                    : expandRoles((window.MENU_DATA && window.MENU_DATA.DEFAULT_CONFIG) || {}),
                                statuses: results[2].exists ? (results[2].data() || {}).statuses || {} : {}
                            };
                            const cachedUserData = {};
                            Object.keys(access.userData).forEach(function (key) {
                                if (key === 'fullName' || key === 'selectedSection' || /role$/i.test(key)) {
                                    cachedUserData[key] = access.userData[key];
                                }
                            });
                            try {
                                localStorage.setItem(accessCacheKey, JSON.stringify({
                                    userData: cachedUserData,
                                    menuConfig: access.menuConfig,
                                    statuses: access.statuses
                                }));
                            } catch (error) {
                                console.warn('[Finance] Could not save access settings:', error);
                            }
                            const refreshedSession = buildSession(access);
                            if (typeof options.onAccessRefresh === 'function') options.onAccessRefresh(refreshedSession);
                        }).catch(function (error) {
                            console.warn('[Finance] Background access refresh failed:', error.message || error);
                        });
                    }
                    if (cachedSession || !navigator.onLine) return cachedSession;
                }
            }
            const [userSnapshot, menuSnapshot, statusSnapshot] = await Promise.all([
                getOfflineFirstDocument(window.DB.getUser(user.uid)),
                getOfflineFirstDocument(window.DB.getMenuConfig()),
                getOfflineFirstDocument(window.DB.getSetting('pageStatuses'))
            ]);
            if (!userSnapshot.exists) throw new Error('Your user profile could not be found.');

            const userData = userSnapshot.data() || {};
            if (options.offlineFirst) {
                const access = {
                    userData: userData,
                    menuConfig: menuSnapshot.exists
                        ? expandRoles((menuSnapshot.data() || {}).config || {})
                        : expandRoles((window.MENU_DATA && window.MENU_DATA.DEFAULT_CONFIG) || {}),
                    statuses: statusSnapshot.exists ? (statusSnapshot.data() || {}).statuses || {} : {}
                };
                const session = buildSession(access);
                if (!session) return null;
                const cachedUserData = {};
                Object.keys(userData).forEach(function (key) {
                    if (key === 'fullName' || key === 'selectedSection' || /role$/i.test(key)) {
                        cachedUserData[key] = userData[key];
                    }
                });
                try {
                    localStorage.setItem(accessCacheKey, JSON.stringify({
                        userData: cachedUserData,
                        menuConfig: access.menuConfig,
                        statuses: access.statuses
                    }));
                } catch (error) {
                    console.warn('[Finance] Could not save access settings:', error);
                }
                return session;
            }
            const rawRole = String(userData.role || '').toLowerCase().trim();
            const sectionRoleKey = section.replace(/\s+/g, '').replace(/[^\w]/g, '').toLowerCase() + 'role';
            const role = rawRole && rawRole !== 'user'
                ? rawRole.replace(/[_-]+/g, ' ')
                : String(userData[sectionRoleKey] || 'user').toLowerCase().replace(/[_-]+/g, ' ').trim();

            const configSource = menuSnapshot.exists
                ? (menuSnapshot.data() || {}).config || {}
                : (window.MENU_DATA && window.MENU_DATA.DEFAULT_CONFIG) || {};
            const config = expandRoles(configSource);
            const permission = findPagePermission(config, role, pageLink);
            if (!permission || !permission.view) throw new Error('This page is not enabled for your role in Menu Manager.');

            const pageStatus = ((statusSnapshot.data() || {}).statuses || {})[pageLink] || 'active';
            if (pageStatus !== 'active') throw new Error('This page is currently ' + pageStatus + '. Contact an administrator.');

            const canEdit = permission.add === true || permission.update === true;
            const badge = document.getElementById('finance-role-badge');
            if (badge) badge.textContent = role;
            const readonlyBanner = document.getElementById('finance-readonly-banner');
            if (readonlyBanner && !canEdit) readonlyBanner.style.display = 'flex';
            if (loading) loading.style.display = 'none';
            const gate = document.getElementById('finance-gate');
            if (gate) gate.style.display = 'none';
            const content = document.getElementById('finance-content');
            if (content) content.style.display = 'block';
            return { user: user, userData: userData, role: role, permission: permission, canEdit: canEdit };
        } catch (error) {
            console.error('[Finance] page initialization failed:', error);
            showGate('error', 'Could not open ' + pageName, error.message || 'An unexpected error occurred.');
            return null;
        }
    }

    function buildFinanceDeltas(options) {
        const deltas = Object.assign({}, options.deltas || {});
        const amount = Number(options.amount) || 0;
        const type = String(options.type || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
        if (type === 'profit' && !Object.prototype.hasOwnProperty.call(deltas, 'profitBalance')) {
            deltas.profitBalance = amount;
        }
        if ((type === 'expense' || type === 'expenses') &&
            !Object.prototype.hasOwnProperty.call(deltas, 'expenses')) {
            deltas.expenses = amount;
        }
        const cashDelta = Number(deltas.cashBalance) || 0;
        const hasCashIn = Object.prototype.hasOwnProperty.call(options, 'cashIn');
        const hasCashOut = Object.prototype.hasOwnProperty.call(options, 'cashOut');
        const cashIn = hasCashIn
            ? Number(options.cashIn) || 0
            : type === 'sales_revenue_and_profit' || type === 'cash_in' || type === 'cashin'
                ? amount
                : Math.max(cashDelta, 0);
        const cashOut = hasCashOut
            ? Number(options.cashOut) || 0
            : type === 'expense' || type === 'expenses' || type === 'stock_addition_cost' ||
                type === 'cash_out' || type === 'cashout'
                ? (cashDelta < 0 ? Math.abs(cashDelta) : amount)
                : Math.max(-cashDelta, 0);

        deltas.cashBalance = cashIn - cashOut;
        deltas.totalCashIn = (Number(deltas.totalCashIn) || 0) + cashIn;
        deltas.totalCashOut = (Number(deltas.totalCashOut) || 0) + cashOut;
        return { deltas: deltas, cashIn: cashIn, cashOut: cashOut };
    }

    function buildFinanceRecord(options, current, queuedOffline) {
        const applied = buildFinanceDeltas(options);
        const before = {
            cashBalance: Number(current.cashBalance) || 0,
            profitBalance: Number(current.profitBalance) || 0,
            assetValue: Number(current.assetValue) || 0,
            expenses: Number(current.expenses) || 0,
            totalCashIn: Number(current.totalCashIn) || 0,
            totalCashOut: Number(current.totalCashOut) || 0
        };
        const after = Object.assign({}, before, options.changes || {});
        Object.keys(applied.deltas).forEach(function (field) {
            after[field] = (Number(before[field]) || 0) + (Number(applied.deltas[field]) || 0);
        });
        const now = window.DB.serverTimestamp();
        const record = {
            type: options.type,
            date: options.date,
            amount: Number(options.amount) || 0,
            cashIn: applied.cashIn,
            cashOut: applied.cashOut,
            description: options.description,
            status: 'completed',
            before: before,
            after: after,
            beforeAmount: options.amountField ? before[options.amountField] : null,
            afterAmount: options.amountField ? after[options.amountField] : null,
            amountField: options.amountField || '',
            actorUid: options.actor.uid,
            actorName: options.actor.name || options.actor.email || 'Unknown',
            createdAt: now,
            updatedAt: now
        };
        if (queuedOffline) record.syncState = 'queued';
        if (options.details) Object.assign(record, options.details);
        return { before: before, after: after, record: record, now: now, deltas: applied.deltas };
    }

    async function applyOfflineChange(options, transactionRef, summaryRef) {
        let transactionSnapshot;
        let summarySnapshot;
        try {
            [transactionSnapshot, summarySnapshot] = await Promise.all([
                transactionRef.get({ source: 'cache' }),
                summaryRef.get({ source: 'cache' })
            ]);
        } catch (error) {
            throw new Error('Offline finance data is not cached yet. Open Finance while online, then retry.');
        }
        if (transactionSnapshot.exists) {
            return { alreadyApplied: true, transaction: transactionSnapshot.data() };
        }
        if (!summarySnapshot.exists) {
            throw new Error('Finance balances are not available offline yet. Open Finance while online, then retry.');
        }

        const current = summarySnapshot.data() || {};
        const change = buildFinanceRecord(options, current, true);
        const summaryUpdate = Object.assign({}, options.changes || {}, {
            date: options.date,
            createdAt: current.createdAt || change.now,
            updatedAt: change.now,
            updatedBy: options.actor.uid,
            updatedByName: options.actor.name || options.actor.email || 'Unknown'
        });
        Object.keys(change.deltas).forEach(function (field) {
            summaryUpdate[field] = window.DB.increment(Number(change.deltas[field]) || 0);
        });

        const batch = window.DB._firestore.batch();
        batch.set(summaryRef, summaryUpdate, { merge: true });
        batch.set(transactionRef, change.record);
        batch.commit().catch(function (error) {
            console.error('[Finance] Offline write failed to sync:', error);
            showToast('A queued finance update could not sync: ' + error.message, 'error');
        });
        return { alreadyApplied: false, queuedOffline: true, transaction: change.record };
    }

    async function applyChange(options) {
        if (!options || !/^\d{4}-\d{2}-\d{2}$/.test(String(options.date || ''))) {
            throw new Error('A valid business date is required for finance transactions.');
        }
        const firestore = window.DB._firestore;
        const summaryRef = window.DB.getFinanceSummary(options.date);
        const transactionRef = options.transactionId
            ? window.DB.getFinanceTransaction(options.transactionId)
            : window.DB.getFinanceTransactions().doc();
        if (!navigator.onLine) return applyOfflineChange(options, transactionRef, summaryRef);

        try {
            return await firestore.runTransaction(async function (transaction) {
                const transactionSnapshot = await transaction.get(transactionRef);
                if (transactionSnapshot.exists) return { alreadyApplied: true, transaction: transactionSnapshot.data() };

                const summarySnapshot = await transaction.get(summaryRef);
                const current = summarySnapshot.exists ? summarySnapshot.data() || {} : {};
                const change = buildFinanceRecord(options, current, false);

                transaction.set(summaryRef, Object.assign({}, change.after, {
                    date: options.date,
                    createdAt: summarySnapshot.exists ? current.createdAt || change.now : change.now,
                    updatedAt: change.now,
                    updatedBy: options.actor.uid,
                    updatedByName: options.actor.name || options.actor.email || 'Unknown'
                }), { merge: true });
                transaction.set(transactionRef, change.record);
                return { alreadyApplied: false, transaction: change.record };
            });
        } catch (error) {
            if (!navigator.onLine || error.code === 'unavailable') {
                return applyOfflineChange(options, transactionRef, summaryRef);
            }
            throw error;
        }
    }

    function financeCheckoutId(date, step) {
        return 'checkout-' + date + '-' + step;
    }

    function getDateBounds(date) {
        const start = new Date(date + 'T00:00:00.000Z');
        return { start: start, end: new Date(start.getTime() + 86400000) };
    }

    function showToast(message, type) {
        const toast = document.getElementById('finance-toast');
        if (!toast) return;
        toast.textContent = message;
        toast.className = 'finance-toast show ' + (type || 'info');
        clearTimeout(toast._hide);
        toast._hide = setTimeout(function () { toast.classList.remove('show'); }, 3600);
    }

    window.FinanceApp = {
        applyChange: applyChange,
        escapeHtml: escapeHtml,
        financeCheckoutId: financeCheckoutId,
        formatCurrency: formatCurrency,
        getOfflineFirst: getOfflineFirst,
        getOfflineFirstDocument: getOfflineFirstDocument,
        getDateBounds: getDateBounds,
        getToday: getToday,
        init: init,
        showToast: showToast
    };
})();
