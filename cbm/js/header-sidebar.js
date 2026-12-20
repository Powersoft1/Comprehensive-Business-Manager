// header-sidebar.js - Enhanced Dynamic Header and Sidebar Component
class DynamicHeaderSidebar {
    static init() {
        this.render();
        this.bindEvents();
        this.initializeAuthListener();
        this.loadTheme();
        this.updateBusinessDetails();
        this.handleResponsiveHeader();
        this.updateProjectSwitchOptions();
    }

    // ---------- NAVIGATION LOADING ----------
    static async loadNavigationFromDB() {
        try {
            const cached = localStorage.getItem('nav_config_cache');
            const cacheTime = localStorage.getItem('nav_config_cache_time');
            if (cached && cacheTime) {
                const age = Date.now() - parseInt(cacheTime);
                if (age < 300000) return JSON.parse(cached);
            }
            const db = firebase.firestore();
            const doc = await db.collection('system_config').doc('navigation_config').get();
            if (doc.exists) {
                const navConfig = (doc.data() || {}).config || {};
                localStorage.setItem('nav_config_cache', JSON.stringify(navConfig));
                localStorage.setItem('nav_config_cache_time', Date.now().toString());
                return navConfig;
            }
            return {};
        } catch (error) {
            console.error('Error loading navigation:', error);
            const cached = localStorage.getItem('nav_config_cache');
            if (cached) { try { return JSON.parse(cached); } catch (e) { return {}; } }
            return {};
        }
    }

    // ---------- UPDATE NAVIGATION ----------
    static async updateNavigation(userRole) {
        const navContainer = document.getElementById('sidebar-nav');
        if (!navContainer) return;
        try {
            const navConfig = await this.loadNavigationFromDB();
            const roleGroups = navConfig[userRole] || [];
            const generalGroups = navConfig['general'] || [];
            const quickActions = this.getQuickActionsGroup();
            const accountGroup = this.getAccountGroup();
            const allGroups = [];
            allGroups.push(quickActions);
            roleGroups.forEach(g => { if (g.id !== 'quick-actions' && g.id !== 'account') allGroups.push(g); });
            generalGroups.forEach(g => { if (g.id !== 'quick-actions' && g.id !== 'account') allGroups.push(g); });
            allGroups.push(accountGroup);
            const uniqueGroups = [];
            const seenIds = new Set();
            allGroups.forEach(g => { if (!seenIds.has(g.id)) { seenIds.add(g.id); uniqueGroups.push(g); } });
            if (uniqueGroups.length === 0) { this.setDefaultNavigation(); return; }
            navContainer.innerHTML = this.generateNavHTML(uniqueGroups);
            this.highlightCurrentPage();
        } catch (error) {
            console.error('Error updating navigation:', error);
            this.setDefaultNavigation();
        }
    }

    static getQuickActionsGroup() {
        return {
            id: 'quick-actions',
            label: 'Quick Actions',
            items: [{ icon: 'fa-tachometer-alt', text: 'Dashboard', href: '#' }]
        };
    }

    static getAccountGroup() {
        return {
            id: 'account',
            label: 'Account',
            items: [
                { icon: 'fa-user', text: 'My Profile', href: 'profile.html' },
                { icon: 'fa-sign-out-alt', text: 'Logout', href: '#',
                  onclick: 'DynamicHeaderSidebar.logout()', class: 'h-logout-btn' }
            ]
        };
    }

    // ---------- URL PARAM READER ----------
    static getUrlParam(name) {
        try {
            var s = window.location.search || '';
            if (s) {
                var q = s.charAt(0) === '?' ? s.substring(1) : s;
                var parts = q.split('&');
                for (var i = 0; i < parts.length; i++) {
                    var p = parts[i];
                    if (!p) continue;
                    var eq = p.indexOf('=');
                    var k = eq === -1 ? decodeURIComponent(p) : decodeURIComponent(p.substring(0, eq));
                    var v = eq === -1 ? '' : decodeURIComponent(p.substring(eq + 1));
                    if (k.toLowerCase() === name.toLowerCase()) return v;
                }
            }
            if (typeof URLSearchParams !== 'undefined') {
                var sp = new URLSearchParams(s);
                return sp.get(name);
            }
        } catch (e) {}
        return null;
    }

    // ---------- PROJECT LOCK ----------
    static isProjectChangeLocked() {
        var cfg = window.dbjsConfig || {};
        var cfgProjectId = cfg.projectId || null;
        var allowCfg = cfg.allowProjectChange !== false;
        if (cfgProjectId && allowCfg === false) return true;
        var urlChange = this.getUrlParam('change');
        if (!cfgProjectId && urlChange !== null) {
            var lc = String(urlChange).toLowerCase();
            if (lc === 'false' || lc === '0' || lc === 'no') return true;
        }
        return false;
    }

    // ---------- SOFTWARE LOCK ----------
    static isSoftwareChangeLocked() {
        var cfg = window.dbjsConfig || {};
        var cfgSoftwareId = cfg.softwareId || null;
        var allowCfg = cfg.allowSoftwareChange !== false;
        if (cfgSoftwareId && allowCfg === false) return true;
        var urlChange = this.getUrlParam('change');
        if (!cfgSoftwareId && urlChange !== null) {
            var lc = String(urlChange).toLowerCase();
            if (lc === 'false' || lc === '0' || lc === 'no') return true;
        }
        return false;
    }

    // ---------- PROJECT SWITCH OPTIONS ----------
    static updateProjectSwitchOptions() {
        const softwareId = this.getCurrentSoftwareId();
        const projects = this.getProjectsFromConfig(softwareId);
        const projectList = document.querySelector('.project-list');
        if (projectList) {
            projectList.innerHTML = '';
            if (projects && Object.keys(projects).length > 0) {
                Object.keys(projects).forEach(projectKey => {
                    const project = projects[projectKey];
                    const displayName = project.projectName || project.shortName || project.businessName || projectKey;
                    const icon = projectKey === 'development' ? 'fa-tool' : 'fa-store';
                    const option = document.createElement('div');
                    option.className = 'project-option';
                    option.setAttribute('data-project', projectKey);
                    option.innerHTML = `<i class="fas ${icon}"></i><span>${displayName}</span>`;
                    projectList.appendChild(option);
                });
            }
        }
        const currentProject = this.getCurrentProject();
        const currentProjectElement = document.querySelector('.current-project span');
        const projectsData = this.getProjectsFromConfig(softwareId);
        if (currentProjectElement && projectsData && projectsData[currentProject]) {
            currentProjectElement.textContent = this.getProjectDisplayName(currentProject) || currentProject;
        } else if (currentProjectElement) {
            currentProjectElement.textContent = 'No Project';
        }
    }

    // ---------- HELPERS ----------
    static getCurrentSoftwareId() {
        if (typeof window.getSelectedSoftwareId === 'function') return window.getSelectedSoftwareId();
        return localStorage.getItem('selectedSoftwareId') || null;
    }

    static getProjectsFromConfig(softwareId) {
        if (!softwareId) return null;
        if (typeof window.getProjectsForSoftware === 'function') return window.getProjectsForSoftware(softwareId);
        if (window.FIREBASE_CONFIGS && window.FIREBASE_CONFIGS[softwareId]) {
            return window.FIREBASE_CONFIGS[softwareId].projects || null;
        }
        return null;
    }

    static getProjectDisplayName(projectKey) {
        const softwareId = this.getCurrentSoftwareId();
        if (typeof window.getProjectDisplayName === 'function') return window.getProjectDisplayName(softwareId, projectKey);
        const projects = this.getProjectsFromConfig(softwareId);
        if (projects && projects[projectKey]) {
            const p = projects[projectKey];
            return p.projectName || p.shortName || p.businessName || projectKey;
        }
        return projectKey;
    }

    static handleResponsiveHeader() {
        this.updateBusinessNameForDevice();
        window.addEventListener('resize', () => this.updateBusinessNameForDevice());
    }

    static updateBusinessNameForDevice() {
        const businessNameEl = document.querySelector('.business-name');
        const details = this.getBusinessDetailsFromStorage();
        if (!businessNameEl || !details) return;
        const isMobile = window.innerWidth < 768;
        businessNameEl.textContent = isMobile ? (details.shortName || details.businessName) : details.businessName;
    }

    static getBusinessDetailsFromStorage() {
        const saved = localStorage.getItem('businessDetails');
        if (saved) { try { return JSON.parse(saved); } catch (e) { return null; } }
        return null;
    }

    static updateBusinessDetails() {
        let details = this.getBusinessDetailsFromStorage();
        if (!details) {
            if (typeof window.getCurrentBusinessDetails === 'function') {
                details = window.getCurrentBusinessDetails();
            } else {
                details = window.DEFAULT_BUSINESS || {
                    businessName: 'Business', shortName: 'Business', logo: '', address: '', email: '', phone: ''
                };
            }
            localStorage.setItem('businessDetails', JSON.stringify(details));
        }
        const businessNameEl = document.querySelector('.business-name');
        const logoImg = document.querySelector('.business-logo');
        if (businessNameEl && details) {
            const isMobile = window.innerWidth < 768;
            businessNameEl.textContent = isMobile ? (details.shortName || details.businessName) : details.businessName;
        }
        if (logoImg && details && details.logo) logoImg.src = details.logo;

        const softwareId = this.getCurrentSoftwareId();
        const projects = this.getProjectsFromConfig(softwareId);
        const currentProject = this.getCurrentProject();
        const currentProjectElement = document.querySelector('.current-project span');
        if (currentProjectElement && projects && projects[currentProject]) {
            currentProjectElement.textContent = this.getProjectDisplayName(currentProject) || currentProject;
        } else if (currentProjectElement) {
            currentProjectElement.textContent = 'No Project';
        }
    }

    static getDefaultBusinessDetails() {
        return window.DEFAULT_BUSINESS || {
            businessName: 'Business', shortName: 'Business', logo: '', address: '', email: '', phone: ''
        };
    }

    static initializeAuthListener() {
        firebase.auth().onAuthStateChanged((user) => {
            if (user) {
                this.loadUserData(user);
            } else {
                this.setDefaultNavigation();
                this.updateHeaderForGuest();
                this.hideProjectSwitchButton();
            }
        });
    }

    static async loadUserData(user) {
        try {
            const userDoc = await firebase.firestore().collection('users').doc(user.uid).get();
            if (userDoc.exists) {
                const userData = userDoc.data();
                this.updateUserProfile(user, userData);
                await this.updateNavigation(userData.role);
                this.updateHeaderForUser();

                // Any logged-in user can switch projects — UNLESS locked by cfg or URL
                if (this.isProjectChangeLocked()) {
                    this.hideProjectSwitchButton();
                } else {
                    this.showProjectSwitchButton();
                }
            } else {
                this.setDefaultNavigation();
                this.updateHeaderForGuest();
                this.hideProjectSwitchButton();
            }
        } catch (error) {
            console.error('Error loading user data:', error);
            this.setDefaultNavigation();
            this.updateHeaderForGuest();
            this.hideProjectSwitchButton();
        }
    }

    static toggleDarkMode() {
        const isDarkMode = document.body.classList.toggle('dark-mode');
        localStorage.setItem('darkMode', isDarkMode);
        this.updateThemeIcon();
        this.applyDarkModeToAllPages(isDarkMode);
        const themeBtn = document.querySelector('.theme-toggle-btn');
        if (themeBtn) {
            const themeIcon = themeBtn.querySelector('i');
            if (themeIcon) themeIcon.className = 'fas fa-sync-alt fa-spin';
            themeBtn.style.opacity = '0.8';
            themeBtn.style.transform = 'scale(0.95)';
            themeBtn.style.pointerEvents = 'none';
        }
        setTimeout(() => this.refreshParentPage(), 500);
    }

    static refreshCurrentPage() {
        const refreshBtn = document.querySelector('.refresh-btn');
        if (refreshBtn) {
            const refreshIcon = refreshBtn.querySelector('i');
            if (refreshIcon) refreshIcon.className = 'fas fa-sync-alt fa-spin';
            refreshBtn.style.opacity = '0.8';
            refreshBtn.style.pointerEvents = 'none';
        }
        setTimeout(() => window.location.reload(), 500);
    }

    static refreshParentPage() {
        const refreshBtn = document.querySelector('.refresh-btn');
        if (refreshBtn) {
            const refreshIcon = refreshBtn.querySelector('i');
            if (refreshIcon) refreshIcon.className = 'fas fa-sync-alt fa-spin';
            refreshBtn.style.opacity = '0.8';
            refreshBtn.style.pointerEvents = 'none';
        }
        if (window.self !== window.top) {
            try { window.parent.location.reload(); }
            catch (e) {
                try {
                    window.parent.postMessage('REFRESH_PARENT', '*');
                    setTimeout(() => window.location.reload(), 500);
                } catch (e2) {
                    setTimeout(() => window.location.reload(), 500);
                }
            }
        } else {
            setTimeout(() => window.location.reload(), 500);
        }
    }

    // ---------- PROJECT SWITCH BUTTON ----------
    static showProjectSwitchButton() {
        const btn = document.querySelector('.project-switch-btn');
        if (btn) btn.style.display = 'flex';
    }

    static hideProjectSwitchButton() {
        const btn = document.querySelector('.project-switch-btn');
        if (btn) btn.style.display = 'none';
    }

    // ---------- USER PROFILE ----------
    static updateUserProfile(user, userData) {
        const usernameElement = document.querySelector('.username');
        const userRoleElement = document.querySelector('.user-role');
        const profileImageElement = document.querySelector('.profile-image');
        const profileIconElement = document.querySelector('.profile-icon');

        if (usernameElement) usernameElement.textContent = userData.fullName || user.email || 'User';
        if (userRoleElement) userRoleElement.textContent = userData.role || 'User';

        // Matches Profile.html: profilePicture stored as base64 in Firestore
        const profilePicture = userData.profilePicture || userData.profileImage || null;

        if (profilePicture && profileImageElement) {
            profileImageElement.src = profilePicture;
            profileImageElement.style.display = 'block';
            if (profileIconElement) profileIconElement.style.display = 'none';
        } else if (profileIconElement) {
            this.createNameAvatar(userData, profileIconElement);
            profileIconElement.style.display = 'flex';
            if (profileImageElement) profileImageElement.style.display = 'none';
        }
    }

    static createNameAvatar(userData, container) {
        const name = userData.fullName || 'User';
        const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
        const colors = ['#4361ee','#3a0ca3','#7209b7','#f72585','#4cc9f0','#4895ef','#560bad','#b5179e'];
        const bgColor = colors[name.length % colors.length];
        container.innerHTML = `<span class="name-avatar">${initials}</span>`;
        container.style.backgroundColor = bgColor;
    }

    static updateHeaderForUser() {
        const userProfileLink = document.querySelector('.user-profile-link');
        const loginButton = document.querySelector('.login-button');
        if (userProfileLink) userProfileLink.style.display = 'flex';
        if (loginButton) loginButton.style.display = 'none';
    }

    static updateHeaderForGuest() {
        const userProfileLink = document.querySelector('.user-profile-link');
        const loginButton = document.querySelector('.login-button');
        if (userProfileLink) userProfileLink.style.display = 'none';
        if (loginButton) loginButton.style.display = 'flex';
    }

    static generateNavHTML(navGroups) {
        let navHTML = '';
        navGroups.forEach(group => {
            if (group.items && group.items.length > 0) {
                navHTML += `<li class="divider"><hr><span class="divider-label">${group.label}</span></li>`;
                group.items.forEach(item => {
                    const onclickAttr = item.onclick ? `onclick="${item.onclick}"` : '';
                    const classAttr = item.class ? `class="${item.class}"` : '';
                    let icon = item.icon || 'fa-circle';
                    if (!icon.startsWith('fa-')) icon = 'fa-' + icon;
                    const text = item.text || 'Untitled';
                    const href = item.href || '#';
                    navHTML += `<li><a href="${href}" ${onclickAttr} ${classAttr}>
                        <div class="nav-icon"><i class="fas ${icon}"></i></div>
                        <span class="nav-text">${text}</span>
                        ${item.badge ? `<span class="nav-badge">${item.badge}</span>` : ''}
                    </a></li>`;
                });
            }
        });
        return navHTML;
    }

    static setDefaultNavigation() {
        const navContainer = document.getElementById('sidebar-nav');
        if (!navContainer) return;
        const defaultGroups = [
            { id: 'quick-actions', label: 'Quick Actions', items: [
                { icon: 'fa-tachometer-alt', text: 'Dashboard', href: '#' }
            ]},
            { id: 'account', label: 'Account', items: [
                { icon: 'fa-user', text: 'My Profile', href: 'profile.html' },
                { icon: 'fa-sign-out-alt', text: 'Logout', href: '#',
                  onclick: 'DynamicHeaderSidebar.logout()', class: 'h-logout-btn' }
            ]}
        ];
        navContainer.innerHTML = this.generateNavHTML(defaultGroups);
        this.highlightCurrentPage();
    }

    static render() {
        const savedDetails = localStorage.getItem('businessDetails');
        let details = this.getDefaultBusinessDetails();
        if (savedDetails) {
            try {
                const parsed = JSON.parse(savedDetails);
                details = Object.assign({}, details, parsed);
            } catch (e) {}
        }
        const softwareId = this.getCurrentSoftwareId();
        const projects = this.getProjectsFromConfig(softwareId);
        const currentProject = this.getCurrentProject();
        let projectDisplayName = 'No Project';
        if (projects && projects[currentProject]) projectDisplayName = this.getProjectDisplayName(currentProject);

        const isMobile = window.innerWidth < 768;
        const headerDisplayName = isMobile ? (details.shortName || details.businessName) : details.businessName;

        const headerElement = document.getElementById('header');
        if (headerElement) { headerElement.style.width = '0px'; headerElement.style.display = 'none'; }

        const headerContainer = document.getElementById('app-header');
        if (headerContainer) {
            const headerHTML = `
                <div id="app-header" class="app-header">
                    <div class="header-left">
                        <button class="sidebar-toggle" aria-label="Toggle sidebar"><i class="fas fa-bars"></i></button>
                        <div class="logo-container">
                            <img src="${details.logo || ''}" alt="${details.businessName || 'Business'}" class="business-logo">
                            <div class="logo-text">
                                <h1 class="business-name">${headerDisplayName || ''}</h1>
                                <marquee class="header-marquee" behavior="scroll" direction="left" scrollamount="3">
                                    <span>✦ Developed by <strong>PowerSoft</strong> ✦</span>
                                </marquee>
                            </div>
                        </div>
                    </div>
                    <div class="header-right">
                        <a href="profile.html" class="user-profile-link">
                            <div class="user-profile">
                                <div class="user-info">
                                    <span class="username">Loading...</span>
                                    <span class="user-role">Role...</span>
                                </div>
                                <div class="profile-image-container">
                                    <img src="" alt="Profile" class="profile-image">
                                    <div class="profile-icon"><i class="fas fa-user"></i></div>
                                </div>
                            </div>
                        </a>
                        <a href="login.html" class="login-button">
                            <div class="login-btn">
                                <i class="fas fa-sign-in-alt"></i>
                                <span class="login-text">LOGIN</span>
                            </div>
                        </a>
                    </div>
                </div>`;
            headerContainer.innerHTML = headerHTML;
        }

        let projectOptionsHTML = '';
        if (projects && Object.keys(projects).length > 0) {
            Object.keys(projects).forEach(projectKey => {
                const p = projects[projectKey];
                const displayName = p.projectName || p.shortName || p.businessName || projectKey;
                const icon = projectKey === 'development' ? 'fa-tool' : 'fa-store';
                projectOptionsHTML += `<div class="project-option" data-project="${projectKey}">
                    <i class="fas ${icon}"></i><span>${displayName}</span>
                </div>`;
            });
        }

        const sidebarHTML = `
            <aside class="app-sidebar">
                <div class="sidebar-header">
                    <div class="current-project">
                        <i class="fas fa-diagram-project"></i>
                        <span>${projectDisplayName}</span>
                    </div>
                </div>
                <nav class="sidebar-nav">
                    <div class="sidebar-controls">
                        <button class="refresh-btn" onclick="DynamicHeaderSidebar.refreshCurrentPage()" title="Refresh Page">
                            <div class="refresh-icon"><i class="fas fa-sync-alt"></i></div>
                            <div class="refresh-text"><span class="refresh-title">Refresh</span></div>
                        </button>
                        <button class="theme-toggle-btn" onclick="DynamicHeaderSidebar.toggleDarkMode()" title="Toggle Theme">
                            <div class="theme-icon"><i class="fas fa-moon"></i></div>
                            <div class="theme-text"><span class="theme-title">Dark Mode</span></div>
                        </button>
                        <button class="project-switch-btn" onclick="DynamicHeaderSidebar.showProjectSelector()" title="Switch Project" style="display: none;">
                            <div class="project-icon"><i class="fas fa-code-branch"></i></div>
                            <div class="project-text"><span class="project-title">Switch Project</span></div>
                        </button>
                    </div>
                    <ul id="sidebar-nav">
                        <li class="loading-nav">
                            <div class="nav-loading"><i class="fas fa-spinner fa-spin"></i><span>Loading navigation...</span></div>
                        </li>
                    </ul>
                </nav>
                <div class="sidebar-footer">
                    <div class="app-version">v1.0.0</div>
                    <div class="app-status">
                        <i class="fas fa-circle online-dot"></i>
                        <span>System Online <b>(Production Mode)</b></span>
                    </div>
                </div>
            </aside>`;

        const overlayHTML = '<div class="sidebar-overlay"></div>';
        const projectSelectorHTML = `
            <div class="project-selector-modal" id="project-selector-modal">
                <div class="project-selector-content">
                    <div class="project-selector-header">
                        <h3>Select Project</h3>
                        <button class="close-project-selector" onclick="DynamicHeaderSidebar.hideProjectSelector()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="project-list">${projectOptionsHTML}</div>
                </div>
            </div>`;

        document.body.insertAdjacentHTML('afterbegin', sidebarHTML);
        document.body.insertAdjacentHTML('afterbegin', overlayHTML);
        document.body.insertAdjacentHTML('beforeend', projectSelectorHTML);

        this.addStyles();
        this.ensureSidebarClosed();
        this.adjustMainContent();
        this.updateProjectSwitchOptions();
    }

    static adjustMainContent() {
        const mainContent = document.querySelector('.main-content') || document.querySelector('main');
        const hasHeader = !!document.getElementById('app-header');
        if (mainContent) {
            mainContent.style.marginTop = hasHeader ? '50px' : '0';
            mainContent.style.marginLeft = '0';
        }
    }

    static ensureSidebarClosed() {
        document.body.classList.remove('sidebar-open');
        this.updateToggleIcon();
        const mainContent = document.querySelector('.main-content') || document.querySelector('main');
        if (mainContent) mainContent.style.marginLeft = '0';
    }

    static addStyles() {
        const style = document.createElement('style');
        style.textContent = `
            * { margin: 0; padding: 0; box-sizing: border-box; }

            #app-header {
                background: linear-gradient(10deg, #033b9d, #046829);
                color: white; padding: 0 1.5rem;
                display: flex; justify-content: space-between; align-items: center;
                box-shadow: 0 2px 20px rgba(0, 0, 0, 0.3);
                height: 55px; position: fixed; top: 0; left: 0; right: 0;
                z-index: 1000; backdrop-filter: blur(10px);
            }
            .header-left, .header-right { display: flex; align-items: center; gap: 1rem; }
            .sidebar-toggle {
                background: rgba(255, 255, 255, 0.1); color: white; border: none;
                font-size: 1.2rem; cursor: pointer; padding: 0.5rem;
                border-radius: 8px; transition: all 0.3s ease;
                backdrop-filter: blur(10px);
                border: 1px solid rgba(255, 255, 255, 0.05);
            }
            .sidebar-toggle:hover {
                background: rgba(255, 255, 255, 0.2);
                transform: scale(1.05);
                border-color: rgba(76, 201, 240, 0.2);
            }
            .logo-container { display: flex; align-items: center; gap: 0.75rem; }
            .business-logo { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; border: 2px solid rgba(255, 255, 255, 0.3); }
            .logo-text { display: flex; flex-direction: column; line-height: 1.2; }
            .business-name { font-size: 20px; font-weight: 600; margin: 0; color: #ffffff; letter-spacing: 0.5px; }
            .header-marquee { font-size: 10px; color: rgba(255, 255, 255, 0.6); letter-spacing: 2px; width: 100%; max-width: 250px; margin: 0; padding: 0; font-weight: 300; }
            .header-marquee strong { color: #4cc9f0; font-weight: 500; }
            .user-profile-link { text-decoration: none; color: inherit; }
            .user-profile {
                display: flex; align-items: center; gap: 0.75rem; cursor: pointer;
                padding: 0.2rem 0.75rem; border-radius: 25px; transition: all 0.3s ease;
                background: rgba(255, 255, 255, 0.1); backdrop-filter: blur(10px);
                border: 1px solid rgba(255, 255, 255, 0.05);
            }
            .user-profile:hover {
                background: rgba(255, 255, 255, 0.2);
                transform: translateY(-1px);
                border-color: rgba(76, 201, 240, 0.2);
            }
            .user-info { display: flex; flex-direction: column; align-items: flex-end; }
            .username { font-weight: 600; font-size: 0.8rem; line-height: 1; color: #ffffff; }
            .user-role { font-size: 0.65rem; opacity: 0.6; text-transform: capitalize; color: rgba(255, 255, 255, 0.6); }
            .profile-image-container {
                position: relative; width: 35px; height: 35px; border-radius: 50%;
                overflow: hidden; border: 2px solid rgba(76, 201, 240, 0.3);
            }
            .profile-image { width: 100%; height: 100%; object-fit: cover; display: none; }
            .profile-icon {
                width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;
                background: linear-gradient(135deg, #4361ee, #3a0ca3); color: white; font-size: 1.1rem;
            }
            .name-avatar { font-weight: 600; font-size: 0.8rem; }
            .login-button { text-decoration: none; color: inherit; display: none; }
            .login-btn {
                display: flex; align-items: center; gap: 0.5rem; cursor: pointer;
                padding: 0.4rem 1rem; border-radius: 8px; transition: all 0.3s ease;
                background: linear-gradient(135deg, #2ecc71, #27ae60);
                backdrop-filter: blur(10px);
                border: 1px solid rgba(255, 255, 255, 0.1);
                box-shadow: 0 2px 8px rgba(46, 204, 113, 0.2);
            }
            .login-btn:hover {
                background: linear-gradient(135deg, #27ae60, #219653);
                transform: translateY(-1px);
                box-shadow: 0 4px 12px rgba(46, 204, 113, 0.3);
            }
            .login-btn i { font-size: 0.9rem; }
            .login-text { font-weight: 600; font-size: 0.8rem; letter-spacing: 0.5px; }

            .app-sidebar {
                width: 240px;
                background: linear-gradient(180deg, #0f0f1f 0%, #1a1a3e 100%);
                position: fixed; top: 55px; left: 0; bottom: 0; z-index: 1000;
                box-shadow: 2px 0 30px rgba(0, 0, 0, 0.5);
                transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                overflow: hidden; display: flex; flex-direction: column;
                transform: translateX(-100%);
                border-right: 1px solid rgba(255, 255, 255, 0.05);
            }
            .sidebar-header {
                padding: 0.8rem 1rem; border-bottom: 1px solid rgba(255, 255, 255, 0.05);
                background: rgba(255, 255, 255, 0.02); flex-shrink: 0;
            }
            .current-project {
                display: flex; align-items: center; gap: 0.5rem;
                padding: 0.3rem 0.6rem;
                background: rgba(76, 201, 240, 0.08); border-radius: 6px;
                font-size: 0.75rem; color: #4cc9f0; font-weight: 500;
                border: 1px solid rgba(76, 201, 240, 0.08);
            }
            .current-project i { font-size: 0.7rem; }
            .sidebar-controls {
                padding: 0.6rem; border-bottom: 1px solid rgba(255, 255, 255, 0.05);
                display: grid; grid-template-columns: 1fr 1fr; gap: 0.4rem; flex-shrink: 0;
            }
            .refresh-btn, .project-switch-btn, .theme-toggle-btn {
                display: flex; align-items: center; gap: 0.4rem;
                padding: 0.5rem 0.6rem; border: none; border-radius: 8px; cursor: pointer;
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                color: white; font-size: 0.7rem; justify-content: center;
                font-weight: 600; position: relative; overflow: hidden;
            }
            .refresh-btn::after, .project-switch-btn::after, .theme-toggle-btn::after {
                content: ''; position: absolute; top: 50%; left: 50%;
                width: 0; height: 0; border-radius: 50%;
                background: rgba(255, 255, 255, 0.2);
                transform: translate(-50%, -50%);
                transition: width 0.6s ease, height 0.6s ease;
            }
            .refresh-btn:hover::after, .project-switch-btn:hover::after, .theme-toggle-btn:hover::after {
                width: 300px; height: 300px;
            }
            .refresh-btn {
                background: linear-gradient(135deg, #2ecc71, #1a7a3a);
                box-shadow: 0 2px 8px rgba(46, 204, 113, 0.2);
                grid-column: 1 / 2;
            }
            .refresh-btn:hover {
                background: linear-gradient(135deg, #3ddc84, #27ae60);
                transform: translateY(-2px) scale(1.02);
                box-shadow: 0 4px 20px rgba(46, 204, 113, 0.4);
            }
            .theme-toggle-btn {
                background: linear-gradient(135deg, #8e44ad, #6c3483);
                box-shadow: 0 2px 8px rgba(142, 68, 173, 0.2);
                grid-column: 2 / 3;
            }
            .theme-toggle-btn:hover {
                background: linear-gradient(135deg, #a569bd, #7d3c98);
                transform: translateY(-2px) scale(1.02);
                box-shadow: 0 4px 20px rgba(142, 68, 173, 0.4);
            }
            .project-switch-btn {
                background: linear-gradient(135deg, #f39c12, #d68910);
                box-shadow: 0 2px 8px rgba(243, 156, 18, 0.2);
                grid-column: 1 / 3;
            }
            .project-switch-btn:hover {
                background: linear-gradient(135deg, #f1c40f, #d4ac0d);
                transform: translateY(-2px) scale(1.02);
                box-shadow: 0 4px 20px rgba(243, 156, 18, 0.4);
            }
            .refresh-btn:active, .project-switch-btn:active, .theme-toggle-btn:active {
                transform: scale(0.97) !important;
            }
            .refresh-icon, .project-icon, .theme-icon {
                width: 22px; height: 22px;
                background: rgba(255, 255, 255, 0.15); border-radius: 50%;
                display: flex; align-items: center; justify-content: center;
                border: 1px solid rgba(255, 255, 255, 0.1); flex-shrink: 0;
            }
            .refresh-icon i, .project-icon i, .theme-icon i { font-size: 0.7rem; color: white; }
            .refresh-text, .project-text, .theme-text { display: flex; align-items: center; color: white; line-height: 1; }
            .refresh-title, .project-title, .theme-title { font-weight: 600; font-size: 0.75rem; }

            .sidebar-nav { flex: 1; overflow-y: auto; padding: 0.3rem 0; scroll-behavior: smooth; }
            .sidebar-nav::-webkit-scrollbar { width: 6px; }
            .sidebar-nav::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.02); border-radius: 3px; }
            .sidebar-nav::-webkit-scrollbar-thumb { background: rgba(76, 201, 240, 0.25); border-radius: 3px; }
            .sidebar-nav::-webkit-scrollbar-thumb:hover { background: rgba(76, 201, 240, 0.5); }
            .sidebar-nav ul { list-style: none; padding: 0; margin: 0; }
            .sidebar-nav li { margin: 0.1rem 0; }
            .sidebar-nav a {
                display: flex; align-items: center; gap: 0.8rem;
                padding: 0.5rem 1rem; color: rgba(255, 255, 255, 0.6);
                text-decoration: none; transition: all 0.3s ease;
                border-left: 3px solid transparent;
                position: relative; font-size: 0.8rem;
                border-radius: 0 8px 8px 0; margin: 0 0.3rem;
            }
            .sidebar-nav a:hover {
                background: rgba(76, 201, 240, 0.06);
                color: #4cc9f0; border-left-color: #4cc9f0;
            }
            .sidebar-nav li.active a {
                background: rgba(76, 201, 240, 0.08);
                color: #4cc9f0; border-left-color: #4cc9f0; font-weight: 500;
            }
            .nav-icon {
                width: 18px; height: 18px; display: flex;
                align-items: center; justify-content: center;
                transition: all 0.3s ease; flex-shrink: 0;
            }
            .nav-icon i { font-size: 0.8rem; }
            .sidebar-nav a:hover .nav-icon { transform: scale(1.1); }
            .nav-text { flex: 1; font-weight: 400; font-size: 0.8rem; }
            .nav-badge {
                background: rgba(76, 201, 240, 0.15);
                color: #4cc9f0; padding: 0.1rem 0.5rem;
                border-radius: 12px; font-size: 0.6rem; font-weight: 600;
            }
            .divider { padding: 0.5rem 1rem 0.2rem; }
            .divider hr { border: none; border-top: 1px solid rgba(255, 255, 255, 0.05); margin: 0 0 0.3rem 0; }
            .divider-label { font-size: 0.6rem; font-weight: 600; color: rgba(255, 255, 255, 0.2); text-transform: uppercase; letter-spacing: 1px; }
            .h-logout-btn { color: #e74c3c !important; }
            .h-logout-btn:hover { color: #ff6b6b !important; border-left-color: #e74c3c !important; }
            .loading-nav { padding: 1.5rem; text-align: center; }
            .nav-loading { display: flex; align-items: center; gap: 0.5rem; color: rgba(255, 255, 255, 0.3); font-size: 0.8rem; }
            .nav-loading i { color: #4cc9f0; }
            .sidebar-footer {
                padding: 0.5rem 1rem; border-top: 1px solid rgba(255, 255, 255, 0.05);
                background: rgba(255, 255, 255, 0.02); flex-shrink: 0;
            }
            .app-version { font-size: 0.6rem; color: rgba(255, 255, 255, 0.2); margin-bottom: 0.2rem; }
            .app-status { display: flex; align-items: center; gap: 0.3rem; font-size: 0.6rem; color: rgba(255, 255, 255, 0.2); }
            .online-dot { color: #2ecc71; font-size: 0.4rem; }

            .project-selector-modal {
                position: fixed; top: 0; left: 0; width: 100%; height: 100%;
                background: rgba(0, 0, 0, 0.7); backdrop-filter: blur(10px);
                display: flex; align-items: center; justify-content: center;
                z-index: 2000; opacity: 0; visibility: hidden;
                transition: all 0.3s ease;
            }
            .project-selector-modal.show { opacity: 1; visibility: visible; }
            .project-selector-content {
                background: linear-gradient(135deg, #1a1a3e, #0f0f1f);
                border-radius: 16px; padding: 0; width: 90%; max-width: 400px;
                box-shadow: 0 25px 80px rgba(0, 0, 0, 0.5);
                border: 1px solid rgba(255, 255, 255, 0.05);
            }
            .project-selector-header {
                display: flex; justify-content: space-between; align-items: center;
                padding: 1rem 1.5rem; border-bottom: 1px solid rgba(255, 255, 255, 0.05);
            }
            .project-selector-header h3 { margin: 0; color: #ffffff; font-size: 1rem; font-weight: 600; }
            .close-project-selector {
                background: rgba(255, 255, 255, 0.05); border: none;
                font-size: 1rem; cursor: pointer; color: rgba(255, 255, 255, 0.4);
                padding: 0.3rem 0.6rem; border-radius: 8px; transition: all 0.3s ease;
            }
            .close-project-selector:hover { background: rgba(255, 255, 255, 0.1); color: #ffffff; }
            .project-list { padding: 0.8rem; max-height: 300px; overflow-y: auto; }
            .project-list::-webkit-scrollbar { width: 3px; }
            .project-list::-webkit-scrollbar-track { background: transparent; }
            .project-list::-webkit-scrollbar-thumb { background: rgba(76, 201, 240, 0.2); border-radius: 2px; }
            .project-option {
                display: flex; align-items: center; gap: 0.8rem;
                padding: 0.8rem 1rem; border-radius: 10px; cursor: pointer;
                transition: all 0.3s ease; margin-bottom: 0.3rem;
                font-size: 0.85rem; color: rgba(255, 255, 255, 0.6);
                border: 1px solid transparent;
            }
            .project-option:hover {
                background: rgba(76, 201, 240, 0.06);
                color: #ffffff; border-color: rgba(76, 201, 240, 0.1);
            }
            .project-option:last-child { margin-bottom: 0; }
            .project-option i { width: 18px; text-align: center; color: #4cc9f0; font-size: 0.9rem; }
            .project-option.active {
                background: rgba(76, 201, 240, 0.08);
                color: #4cc9f0; font-weight: 500;
                border-color: rgba(76, 201, 240, 0.15);
            }

            body.sidebar-open .app-sidebar { transform: translateX(0); }
            .main-content, main {
                transition: margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                min-height: 100vh; background: #f8f9fa; margin-left: 0; margin-top: 0;
            }
            @media (min-width: 1024px) {
                body.sidebar-open .main-content,
                body.sidebar-open main { margin-left: 240px; }
            }
            .sidebar-overlay {
                position: fixed; top: 55px; left: 0; right: 0; bottom: 0;
                background-color: rgba(0, 0, 0, 0.5); z-index: 998;
                opacity: 0; visibility: hidden; transition: all 0.3s ease;
                backdrop-filter: blur(2px);
            }
            body.sidebar-open .sidebar-overlay { opacity: 1; visibility: visible; }

            body.dark-mode, body.dark-mode .main-content { background-color: #1a1a2e; color: #e8f4f8; }
            body.dark-mode .app-sidebar { background: linear-gradient(180deg, #2d3748 0%, #1a202c 100%); border-right-color: #2d3748; }
            body.dark-mode .sidebar-header, body.dark-mode .sidebar-footer { background: #2d3748; border-color: #4a5568; }
            body.dark-mode .current-project { background: rgba(66, 153, 225, 0.2); color: #63b3ed; }
            body.dark-mode .sidebar-controls { border-color: #4a5568; }
            body.dark-mode .sidebar-nav a { color: #e8f4f8; }
            body.dark-mode .sidebar-nav a:hover { background: rgba(66, 153, 225, 0.1); color: #63b3ed; }
            body.dark-mode .sidebar-nav li.active a { background: rgba(66, 153, 225, 0.2); color: #63b3ed; }
            body.dark-mode .divider hr { border-color: #4a5568; }
            body.dark-mode .divider-label { color: #a0aec0; }
            body.dark-mode .project-selector-content { background: #2d3748; color: #e8f4f8; }
            body.dark-mode .project-selector-header { border-color: #4a5568; }
            body.dark-mode .project-selector-header h3 { color: #e8f4f8; }
            body.dark-mode .close-project-selector { color: #a0aec0; }
            body.dark-mode .close-project-selector:hover { background: #4a5568; color: #e8f4f8; }
            body.dark-mode .project-option:hover { background: #4a5568; }
            body.dark-mode .project-option.active { background: rgba(66, 153, 225, 0.2); color: #63b3ed; }
            body.dark-mode .project-option i { color: #63b3ed; }

            @media (max-width: 1023px) {
                body.sidebar-open .main-content, body.sidebar-open main { margin-left: 0; }
                .user-info { display: none; }
            }
            @media (max-width: 768px) {
                #app-header { padding: 0 0.8rem; height: 50px; }
                .business-name { font-size: 16px; }
                .header-marquee { font-size: 8px; max-width: 150px; }
                .business-logo { width: 35px; height: 35px; }
                .login-btn { padding: 0.3rem 0.6rem; }
                .login-text { font-size: 0.65rem; }
                .sidebar-controls { padding: 0.4rem; gap: 0.3rem; }
                .refresh-btn, .project-switch-btn, .theme-toggle-btn {
                    padding: 0.4rem 0.4rem; font-size: 0.65rem; gap: 0.3rem; border-radius: 6px;
                }
                .refresh-icon, .project-icon, .theme-icon { width: 20px; height: 20px; }
                .refresh-icon i, .project-icon i, .theme-icon i { font-size: 0.65rem; }
                .refresh-title, .project-title, .theme-title { font-size: 0.7rem; }
                .sidebar-nav a { padding: 0.4rem 0.8rem; font-size: 0.75rem; }
                .app-sidebar { width: 220px; top: 50px; }
                .sidebar-overlay { top: 50px; }
            }
            @media (max-width: 480px) {
                .business-name { font-size: 14px; }
                .header-marquee { font-size: 7px; max-width: 100px; }
                .business-logo { width: 30px; height: 30px; }
                .sidebar-controls { padding: 0.3rem; gap: 0.2rem; }
                .refresh-btn, .project-switch-btn, .theme-toggle-btn {
                    padding: 0.3rem 0.3rem; font-size: 0.55rem; border-radius: 4px;
                }
                .refresh-icon, .project-icon, .theme-icon { width: 16px; height: 16px; }
                .refresh-icon i, .project-icon i, .theme-icon i { font-size: 0.55rem; }
                .refresh-title, .project-title, .theme-title { font-size: 0.6rem; }
                .app-sidebar { width: 200px; }
                .login-btn { padding: 0.2rem 0.4rem; }
                .login-text { font-size: 0.55rem; }
                .login-btn i { font-size: 0.6rem; }
            }
        `;
        document.head.appendChild(style);
    }

    static bindEvents() {
        document.addEventListener('click', (e) => {
            const toggleBtn = e.target.closest('.sidebar-toggle');
            if (toggleBtn) this.toggleSidebar();
        });

        const overlay = document.querySelector('.sidebar-overlay');
        if (overlay) overlay.addEventListener('click', () => this.closeSidebar());

        if (window.innerWidth < 1024) {
            document.addEventListener('click', (e) => {
                if (e.target.closest('.app-sidebar a') && !e.target.closest('.h-logout-btn')) {
                    this.closeSidebar();
                }
            });
        }

        document.addEventListener('click', (e) => {
            const projectOption = e.target.closest('.project-option');
            if (projectOption) this.switchProject(projectOption.getAttribute('data-project'));
        });

        window.addEventListener('resize', () => {
            this.adjustMainContent();
            this.updateBusinessNameForDevice();
        });
    }

    static toggleSidebar() {
        const isOpening = !document.body.classList.contains('sidebar-open');
        document.body.classList.toggle('sidebar-open');
        this.updateToggleIcon();
        this.updateMainContentMargin(isOpening);
    }
    static closeSidebar() {
        document.body.classList.remove('sidebar-open');
        this.updateToggleIcon();
        this.updateMainContentMargin(false);
    }
    static updateToggleIcon() {
        const icon = document.querySelector('.sidebar-toggle i');
        if (icon) {
            icon.className = document.body.classList.contains('sidebar-open') ? 'fas fa-times' : 'fas fa-bars';
        }
    }
    static updateMainContentMargin(isOpen) {
        const main = document.querySelector('.main-content') || document.querySelector('main');
        if (main) {
            if (isOpen && window.innerWidth >= 1024) main.style.marginLeft = '240px';
            else main.style.marginLeft = '0';
        }
    }
    static highlightCurrentPage() {
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        document.querySelectorAll('.app-sidebar a').forEach(link => {
            const li = link.parentElement;
            if (link.getAttribute('href') === currentPage) li.classList.add('active');
            else li.classList.remove('active');
        });
    }

    static getCurrentProject() {
        if (typeof window.getSelectedProject === 'function') return window.getSelectedProject();
        return localStorage.getItem('selectedProject') || null;
    }

    static showProjectSelector() {
        if (this.isProjectChangeLocked()) {
            this.showToast('Project is locked for this site', 'warning');
            return;
        }
        const modal = document.getElementById('project-selector-modal');
        if (!modal) return;
        const currentProject = this.getCurrentProject();
        this.updateProjectSwitchOptions();
        document.querySelectorAll('.project-option').forEach(opt => {
            opt.classList.remove('active');
            if (opt.getAttribute('data-project') === currentProject) opt.classList.add('active');
        });
        modal.classList.add('show');
    }

    static hideProjectSelector() {
        const modal = document.getElementById('project-selector-modal');
        if (modal) modal.classList.remove('show');
    }

    static switchProject(project) {
        if (this.isProjectChangeLocked()) {
            this.showToast('Project is locked for this site', 'warning');
            return;
        }

        if (typeof window.setSelectedProject === 'function') {
            window.setSelectedProject(project);
        } else {
            localStorage.setItem('selectedProject', project);
        }

        localStorage.removeItem('menu_config_cache');
        localStorage.removeItem('menu_config_cache_time');
        localStorage.removeItem('nav_config_cache');
        localStorage.removeItem('nav_config_cache_time');

        const softwareId = this.getCurrentSoftwareId();
        const projects = this.getProjectsFromConfig(softwareId);

        if (projects && projects[project]) {
            const p = projects[project];
            const details = {
                businessName: p.businessName || p.projectName || (window.DEFAULT_BUSINESS && window.DEFAULT_BUSINESS.businessName) || 'Business',
                shortName: p.shortName || (window.DEFAULT_BUSINESS && window.DEFAULT_BUSINESS.shortName) || 'Business',
                logo: p.logo || (window.DEFAULT_BUSINESS && window.DEFAULT_BUSINESS.logo) || '',
                address: p.address || '',
                email: p.email || '',
                phone: p.phone || '',
                projectId: project,
                softwareId: softwareId,
                _projectConfig: p,
                _firebaseConfig: {
                    apiKey: p.apiKey,
                    authDomain: p.authDomain,
                    databaseURL: p.databaseURL,
                    projectId: p.projectId,
                    storageBucket: p.storageBucket,
                    messagingSenderId: p.messagingSenderId,
                    appId: p.appId,
                    measurementId: p.measurementId || ''
                }
            };
            localStorage.setItem('businessDetails', JSON.stringify(details));
        } else if (window.FIREBASE_CONFIGS && window.FIREBASE_CONFIGS[softwareId]) {
            const sw = window.FIREBASE_CONFIGS[softwareId];
            localStorage.setItem('businessDetails', JSON.stringify({
                businessName: sw.businessName || 'Business',
                shortName: sw.shortName || 'Business',
                logo: sw.logo || '',
                address: sw.address || '',
                email: sw.email || '',
                phone: sw.phone || '',
                projectId: project,
                softwareId: softwareId
            }));
        }

        if (typeof window.initializeFirebaseForProject === 'function') {
            window.initializeFirebaseForProject(softwareId, project);
        } else if (typeof window.initializeFirebaseForBranch === 'function') {
            window.initializeFirebaseForBranch(softwareId, project);
        }

        this.updateBusinessDetails();
        this.updateProjectSwitchOptions();
        this.updateBusinessNameForDevice();

        const currentProjectEl = document.querySelector('.current-project span');
        if (currentProjectEl) currentProjectEl.textContent = this.getProjectDisplayName(project) || project;

        this.hideProjectSelector();
        this.showToast(`Switched to ${this.getProjectDisplayName(project)}`, 'success');

        setTimeout(() => this.refreshParentPage(), 500);
    }

    static loadTheme() {
        const darkMode = localStorage.getItem('darkMode') === 'true';
        if (darkMode) document.body.classList.add('dark-mode');
        this.updateThemeIcon();
    }
    static updateThemeIcon() {
        const icon = document.querySelector('.theme-toggle-btn .theme-icon i');
        if (icon) {
            icon.className = document.body.classList.contains('dark-mode') ? 'fas fa-sun' : 'fas fa-moon';
        }
        const themeTitle = document.querySelector('.theme-title');
        if (themeTitle) {
            themeTitle.textContent = document.body.classList.contains('dark-mode') ? 'Light Mode' : 'Dark Mode';
        }
    }
    static applyDarkModeToAllPages(isDarkMode) {
        if (isDarkMode) document.body.classList.add('dark-mode');
        else document.body.classList.remove('dark-mode');
        document.querySelectorAll('iframe').forEach(iframe => {
            try {
                const doc = iframe.contentDocument || iframe.contentWindow.document;
                if (isDarkMode) doc.body.classList.add('dark-mode');
                else doc.body.classList.remove('dark-mode');
            } catch (e) {}
        });
        if (window.self !== window.top) {
            try {
                if (isDarkMode) window.parent.document.body.classList.add('dark-mode');
                else window.parent.document.body.classList.remove('dark-mode');
            } catch (e) {}
        }
    }
    static showToast(message, type = 'success') {
        let toast = document.getElementById('global-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'global-toast';
            toast.style.cssText = `
                position: fixed; bottom: 20px; right: 20px; padding: 10px 16px;
                border-radius: 8px; color: white; font-weight: 500; z-index: 10000;
                opacity: 0; transition: opacity 0.3s ease;
                max-width: 280px; font-size: 0.85rem;
                background: rgba(0, 0, 0, 0.8);
                backdrop-filter: blur(10px);
                border: 1px solid rgba(255, 255, 255, 0.05);
            `;
            document.body.appendChild(toast);
        }
        toast.textContent = message;
        toast.className = `toast ${type}`;
        const colors = { success:'#2ecc71', error:'#e74c3c', warning:'#f39c12', info:'#3498db' };
        toast.style.borderColor = colors[type] || colors.info;
        toast.style.opacity = '1';
        setTimeout(() => { toast.style.opacity = '0'; }, 3000);
    }

    static async logout() {
        try {
            localStorage.removeItem('menu_config_cache');
            localStorage.removeItem('menu_config_cache_time');
            localStorage.removeItem('nav_config_cache');
            localStorage.removeItem('nav_config_cache_time');
            await firebase.auth().signOut();
            window.location.href = 'login.html';
        } catch (error) {
            console.error('Error signing out:', error);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    if (typeof firebase !== 'undefined' && firebase.apps.length > 0) {
        DynamicHeaderSidebar.init();
    } else {
        const checkFirebase = setInterval(() => {
            if (typeof firebase !== 'undefined' && firebase.apps.length > 0) {
                clearInterval(checkFirebase);
                DynamicHeaderSidebar.init();
            }
        }, 100);
    }
});

window.addEventListener('load', () => {
    DynamicHeaderSidebar.ensureSidebarClosed();
    DynamicHeaderSidebar.adjustMainContent();
    DynamicHeaderSidebar.updateBusinessDetails();
    DynamicHeaderSidebar.updateBusinessNameForDevice();
    DynamicHeaderSidebar.updateProjectSwitchOptions();
});

window.DynamicHeaderSidebar = DynamicHeaderSidebar;

// Backwards-compat aliases for any page still calling the old names
window.DynamicHeaderSidebar.updateBranchSwitchOptions = window.DynamicHeaderSidebar.updateProjectSwitchOptions;
window.DynamicHeaderSidebar.showBranchSelector = window.DynamicHeaderSidebar.showProjectSelector;
window.DynamicHeaderSidebar.hideBranchSelector = window.DynamicHeaderSidebar.hideProjectSelector;
window.DynamicHeaderSidebar.switchBranch = window.DynamicHeaderSidebar.switchProject;
window.DynamicHeaderSidebar.getCurrentBranch = window.DynamicHeaderSidebar.getCurrentProject;