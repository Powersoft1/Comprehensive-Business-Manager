// header-sidebar.js - Enhanced Dynamic Header and Sidebar Component
class DynamicHeaderSidebar {
    static init() {
        this.render();
        this.bindEvents();
        this.initializeAuthListener();
        this.loadTheme();
    }

    static initializeAuthListener() {
        firebase.auth().onAuthStateChanged((user) => {
            if (user) {
                this.loadUserData(user);
            } else {
                this.setDefaultNavigation();
                this.updateHeaderForGuest();
                this.hideBranchSwitchButton(); // Hide for guests
            }
        });
    }

    static async loadUserData(user) {
        try {
            const userDoc = await firebase.firestore().collection('users').doc(user.uid).get();
            if (userDoc.exists) {
                const userData = userDoc.data();
                this.updateUserProfile(user, userData);
                this.updateNavigation(userData.role);
                this.updateHeaderForUser();
                
                // Show/hide branch switch button based on role
                this.toggleBranchSwitchButton(userData.role);
            } else {
                this.setDefaultNavigation();
                this.updateHeaderForGuest();
                this.hideBranchSwitchButton(); // Hide if no user data
            }
        } catch (error) {
            console.error('Error loading user data:', error);
            this.setDefaultNavigation();
            this.updateHeaderForGuest();
            this.hideBranchSwitchButton(); // Hide on error
        }
    }

    static toggleDarkMode() {
    const isDarkMode = document.body.classList.toggle('dark-mode');
    localStorage.setItem('darkMode', isDarkMode);
    
    // Update theme icon
    this.updateThemeIcon();
    
    // Apply dark mode to all pages/iframes
    this.applyDarkModeToAllPages(isDarkMode);
    
    // Add visual feedback
    const themeBtn = document.querySelector('.theme-toggle-btn');
    const themeIcon = themeBtn.querySelector('i');
    
    // Store original class
    const originalClass = themeIcon.className;
    
    // Add spinning animation
    themeIcon.className = 'fas fa-sync-alt fa-spin';
    themeBtn.style.opacity = '0.8';
    themeBtn.style.transform = 'scale(0.95)';
    themeBtn.style.pointerEvents = 'none';
    
    // Check if we're in an iframe
    if (window.self !== window.top) {
        // We're in an iframe - send message to parent to refresh
        try {
            window.top.postMessage({ type: 'REFRESH_PAGE' }, '*');
            // Also try to refresh current iframe as fallback
            setTimeout(() => {
                window.location.reload();
            }, 100);
        } catch (e) {
            // Fallback to refreshing just the iframe
            setTimeout(() => {
                window.location.reload();
            }, 500);
        }
    } else {
        // We're in the main window - refresh current page
        setTimeout(() => {
            window.location.reload();
        }, 500);
    }
}


    static toggleBranchSwitchButton(userRole) {
        const branchSwitchBtn = document.querySelector('.branch-switch-btn');
        
        if (branchSwitchBtn) {
            // Show branch switch button only for admin users
            if (userRole === 'admin') {
                branchSwitchBtn.style.display = 'flex';
            } else {
                branchSwitchBtn.style.display = 'none';
            }
        }
    }

    static hideBranchSwitchButton() {
        const branchSwitchBtn = document.querySelector('.branch-switch-btn');
        if (branchSwitchBtn) {
            branchSwitchBtn.style.display = 'none';
        }
    }

    static updateUserProfile(user, userData) {
        const usernameElement = document.querySelector('.username');
        const userRoleElement = document.querySelector('.user-role');
        const profileImageElement = document.querySelector('.profile-image');
        const profileIconElement = document.querySelector('.profile-icon');

        if (usernameElement) {
            usernameElement.textContent = userData.fullName || user.email || 'User';
        }
        
        if (userRoleElement) {
            userRoleElement.textContent = userData.role || 'User';
        }

        if (userData.profileImage && profileImageElement) {
            profileImageElement.src = userData.profileImage;
            profileImageElement.style.display = 'block';
            if (profileIconElement) profileIconElement.style.display = 'none';
        } else if (profileIconElement) {
            // Create avatar from name if no image
            this.createNameAvatar(userData, profileIconElement);
            profileIconElement.style.display = 'flex';
            if (profileImageElement) profileImageElement.style.display = 'none';
        }
    }

    static createNameAvatar(userData, container) {
        const name = userData.fullName || 'User';
        const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
        
        // Generate a consistent color based on the name
        const colors = [
            '#4361ee', '#3a0ca3', '#7209b7', '#f72585', 
            '#4cc9f0', '#4895ef', '#560bad', '#b5179e'
        ];
        const colorIndex = name.length % colors.length;
        const bgColor = colors[colorIndex];
        
        container.innerHTML = `<span class="name-avatar">${initials}</span>`;
        container.style.backgroundColor = bgColor;
    }

    static updateHeaderForUser() {
        const userProfileLink = document.querySelector('.user-profile-link');
        const loginButton = document.querySelector('.login-button');
        
        if (userProfileLink) {
            userProfileLink.style.display = 'flex';
        }
        if (loginButton) {
            loginButton.style.display = 'none';
        }
    }

    static updateHeaderForGuest() {
        const userProfileLink = document.querySelector('.user-profile-link');
        const loginButton = document.querySelector('.login-button');
        
        if (userProfileLink) {
            userProfileLink.style.display = 'none';
        }
        if (loginButton) {
            loginButton.style.display = 'flex';
        }
    }

    static updateNavigation(userRole) {
        const navContainer = document.getElementById('sidebar-nav');
        if (!navContainer) return;

        // Define navigation groups
        const navGroups = [
            {
                id: 'quick-actions',
                label: 'Quick Actions',
                roles: ['admin', 'project manager', 'sales manager'],
                items: [
                    { icon: 'tachometer-alt', text: 'Dashboard', href: '#' },
                    { icon: 'comments', text: 'Live Chat', href: '#' },
                ]
            },
            {
                id: 'administration',
                label: 'Administration',
                roles: ['admin'],
                items: [
                    { icon: 'users-cog', text: 'Admin Dashboard', href: 'admin-menu.html' },
                    { icon: 'cog', text: 'System Settings', href: '#.html' },
                ]
            },
            {
                id: 'sales',
                label: 'Sales Management',
                roles: ['sales manager'],
                items: [
                    { icon: 'shopping-cart', text: 'Sales Manager Dashboard', href: 'saller-menu.html' },
                ]
            },
            {
                id: 'customer',
                label: 'Customer',
                roles: ['customer'],
                items: [
                    { icon: 'history', text: 'Order History', href: '#.html' },
                ]
            },
            {
                id: 'general',
                label: 'General',
                roles: ['admin', 'project manager', 'customer', 'sales manager'],
                items: [
                    { icon: 'info-circle', text: 'About Us', href: '#.html'},
                    { icon: 'headset', text: 'Contact Support', href: '#.html' },
                ]
            },
            {
                id: 'account',
                label: 'Account',
                roles: ['admin', 'project manager', 'customer', 'sales manager'],
                items: [
                    { icon: 'user', text: 'My Profile', href: 'profile.html' },
                    { 
                        icon: 'sign-out-alt', 
                        text: 'Logout', 
                        href: '#',
                        onclick: 'DynamicHeaderSidebar.logout()',
                        class: 'h-logout-btn'
                    }
                ]
            }
        ];

        // Filter groups based on user role
        const filteredGroups = navGroups.filter(group => {
            return group.roles.includes(userRole) && group.items.length > 0;
        });

        navContainer.innerHTML = this.generateNavHTML(filteredGroups);
        this.highlightCurrentPage();
    }

    static setDefaultNavigation() {
        const navContainer = document.getElementById('sidebar-nav');
        if (!navContainer) return;

        const defaultGroups = [
            {
                id: 'quick-actions',
                label: 'Quick Actions',
                items: [
                    { icon: 'tachometer-alt', text: 'Dashboard', href: '#' },
                ]
            },
            {
                id: 'general',
                label: 'General',
                items: [
                    { icon: 'info-circle', text: 'About Us', href: '#.html' },
                    { icon: 'headset', text: 'Contact Support', href: '#.html' },
                ]
            },
            {
                id: 'account',
                label: 'Account',
                items: [
                    { icon: 'sign-in-alt', text: 'Login', href: 'login.html' }
                ]
            }
        ];

        navContainer.innerHTML = this.generateNavHTML(defaultGroups);
        this.highlightCurrentPage();
    }

    static generateNavHTML(navGroups) {
        let navHTML = '';

        navGroups.forEach(group => {
            // Only add group if it has items
            if (group.items && group.items.length > 0) {
                // Add divider with label
                navHTML += `
                    <li class="divider">
                        <hr>
                        <span class="divider-label">${group.label}</span>
                    </li>
                `;

                // Add items for this group
                group.items.forEach(item => {
                    const onclickAttr = item.onclick ? `onclick="${item.onclick}"` : '';
                    const classAttr = item.class ? `class="${item.class}"` : '';
                    navHTML += `
                        <li>
                            <a href="${item.href}" ${onclickAttr} ${classAttr}>
                                <div class="nav-icon">
                                    <i class="fas fa-${item.icon}"></i>
                                </div>
                                <span class="nav-text">${item.text}</span>
                                ${item.badge ? `<span class="nav-badge">${item.badge}</span>` : ''}
                            </a>
                        </li>
                    `;
                });
            }
        });

        return navHTML;
    }

    static render() {
        // Hard-coded business info
        const businessName = "Logo";
        const businessLogo = "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEj8ZPS-4Uuf4Cl2LNPGMqlWzA9tjE9rNuEDI1eNfuIqaX8_Balkq2Gh-XQGK4FRp5vtJAinn7-53TsuNgGFt7P91MSvjmtYUFpmqHN5rDxFKUoH16v7vudrT3W9nmuwV0nUhGuwtRrQcVwK6ab_iNFZAv0VlQhRB1L2x6v6Ci2ocEwejqZxiEoSKIQVgkA/s1600/logo_1.png";
        
        // Get current branch
        const currentBranch = this.getCurrentBranch();
        const branchDisplayName = this.getBranchDisplayName(currentBranch);

        // Check if header container exists
        const headerContainer = document.getElementById('app-header');
        const hasHeaderContainer = !!headerContainer;

        // Create header HTML only if header container exists
        if (hasHeaderContainer) {
            const headerHTML = `
                <header class="app-header">
                    <div class="header-left">
                        <button class="sidebar-toggle" aria-label="Toggle sidebar">
                            <i class="fas fa-bars"></i>
                        </button>
                        <div class="logo-container">
                            <img src="${businessLogo}" alt="${businessName}" class="business-logo">
                            <div class="logo-text">
                                <h1 class="business-name">AGAJI MB</h1>
                                <span class="business-tagline">Business Solutions</span>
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
                                    <div class="profile-icon">
                                        <i class="fas fa-user"></i>
                                    </div>
                                </div>
                            </div>
                        </a>
                        <a href="login.html" class="login-button">
                            <div class="login-btn">
                                <i class="fas fa-sign-in-alt"></i>
                                <span class="login-text">LOGIN NOW</span>
                            </div>
                        </a>
                    </div>
                </header>
            `;

            headerContainer.innerHTML = headerHTML;
        }

        // Create sidebar HTML
        const sidebarHTML = `
            <aside class="app-sidebar">
                <div class="sidebar-header">
                    
                    <div class="current-branch">
                        <i class="fas fa-store"></i>
                        <span>${branchDisplayName}</span>
                    </div>
                </div>
                
                <nav class="sidebar-nav">
                <div class="sidebar-controls">
                    <button class="refresh-btn" onclick="DynamicHeaderSidebar.refreshPage()" title="Refresh Page">
                        <div class="refresh-icon">
                            <i class="fas fa-sync-alt"></i>
                        </div>
                        <div class="refresh-text">
                            <span class="refresh-title">Refresh Page</span>
                            <span class="refresh-subtitle">Get latest updates</span>
                        </div>
                    </button>
                    
                    <button class="branch-switch-btn" onclick="DynamicHeaderSidebar.showBranchSelector()" title="Switch Branch" style="display: none;">
                        <div class="branch-icon">
                            <i class="fas fa-code-branch"></i>
                        </div>
                        <div class="branch-text">
                            <span class="branch-title">Switch Branch</span>
                            <span class="branch-subtitle">Change business branch</span>
                        </div>
                    </button>
                    
                    <button class="theme-toggle-btn" onclick="DynamicHeaderSidebar.toggleDarkMode()" title="Toggle Theme">
                        <div class="theme-icon">
                            <i class="fas fa-moon"></i>
                        </div>
                        <div class="theme-text">
                            <span class="theme-title">Dark Mode</span>
                            <span class="theme-subtitle">Toggle theme</span>
                        </div>
                    </button>
                </div>
                
                
                    <ul id="sidebar-nav">
                        <li class="loading-nav">
                            <div class="nav-loading">
                                <i class="fas fa-spinner fa-spin"></i>
                                <span>Loading navigation...</span>
                            </div>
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
            </aside>
        `;

        // Create overlay and branch selector
        const overlayHTML = '<div class="sidebar-overlay"></div>';
        const branchSelectorHTML = `
            <div class="branch-selector-modal" id="branch-selector-modal">
                <div class="branch-selector-content">
                    <div class="branch-selector-header">
                        <h3>Select Branch</h3>
                        <button class="close-branch-selector" onclick="DynamicHeaderSidebar.hideBranchSelector()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="branch-list">
                        <div class="branch-option" data-branch="cafe">
                            <i class="fas fa-coffee"></i>
                            <span>Cafe Branch</span>
                        </div>
                        <div class="branch-option" data-branch="communication">
                            <i class="fas fa-comments"></i>
                            <span>Communication Branch</span>
                        </div>
                        <div class="branch-option" data-branch="softDrink">
                            <i class="fas fa-wine-bottle"></i>
                            <span>Soft Drink Branch</span>
                        </div>
                        <div class="branch-option" data-branch="electronics">
                            <i class="fas fa-laptop"></i>
                            <span>Electronics Branch</span>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Insert into DOM
        document.body.insertAdjacentHTML('afterbegin', sidebarHTML);
        document.body.insertAdjacentHTML('afterbegin', overlayHTML);
        document.body.insertAdjacentHTML('beforeend', branchSelectorHTML);

        this.addStyles();
        
        // Ensure sidebar is initially closed and no margins
        this.ensureSidebarClosed();
        this.adjustMainContent();
    }

    static adjustMainContent() {
        const mainContent = document.querySelector('.main-content') || document.querySelector('main');
        const hasHeader = !!document.getElementById('app-header');
        
        if (mainContent) {
            if (hasHeader) {
                // Only add top margin for header if app-header exists
                mainContent.style.marginTop = '50px';
            } else {
                // Remove top margin when no header
                mainContent.style.marginTop = '0';
            }
            
            // Always start with no left margin
            mainContent.style.marginLeft = '0';
        }
    }

    static ensureSidebarClosed() {
        // Remove sidebar-open class to ensure sidebar is closed
        document.body.classList.remove('sidebar-open');
        
        // Update toggle icon to show hamburger menu
        this.updateToggleIcon();
        
        // Ensure no margin-left is applied
        const mainContent = document.querySelector('.main-content') || document.querySelector('main');
        if (mainContent) {
            mainContent.style.marginLeft = '0';
        }
    }

    static addStyles() {
        const style = document.createElement('style');
        style.textContent = `
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }

            /* Header Styles */
            .app-header {
                background: linear-gradient(10deg, #033b9d, #046829);
                color: white;
                padding: 0 1.5rem;
                display: flex;
                justify-content: space-between;
                align-items: center;
                box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
                height: 50px;
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                z-index: 1000;
                backdrop-filter: blur(10px);
            }
            
            .header-left, .header-right {
                display: flex;
                align-items: center;
                gap: 1rem;
            }
            
            .sidebar-toggle {
                background: rgba(255, 255, 255, 0.1);
                color: white;
                border: none;
                font-size: 1.2rem;
                cursor: pointer;
                padding: 0.5rem;
                border-radius: 8px;
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                backdrop-filter: blur(10px);
            }
            
            .sidebar-toggle:hover {
                background: rgba(255, 255, 255, 0.2);
                transform: scale(1.05);
            }
            
            .logo-container {
                display: flex;
                align-items: center;
                gap: 0.75rem;
            }
            
            .business-logo {
                width: 40px;
                height: 40px;
                border-radius: 8px;
                object-fit: cover;
                border: 2px solid #ffffffd9;
            }
            
            .logo-text {
                display: flex;
                flex-direction: column;
            }
            
            .business-name {
                font-size: 20px;
                font-weight: 600;
                margin: 0;
                line-height: 1;
            }
            
            .business-tagline {
                font-size: 10px;
                opacity: 0.9;
                font-weight: 400;
            }
            
            .user-profile-link {
                text-decoration: none;
                color: inherit;
            }
            
            .user-profile {
                display: flex;
                align-items: center;
                gap: 0.75rem;
                cursor: pointer;
                padding: 0.2rem 0.75rem;
                border-radius: 25px;
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                background: rgba(255, 255, 255, 0.1);
                backdrop-filter: blur(10px);
            }
            
            .user-profile:hover {
                background: rgba(255, 255, 255, 0.2);
                transform: translateY(-1px);
            }
            
            .user-info {
                display: flex;
                flex-direction: column;
                align-items: flex-end;
            }
            
            .username {
                font-weight: 600;
                font-size: 0.8rem;
                line-height: 1;
            }
            
            .user-role {
                font-size: 0.75rem;
                opacity: 0.8;
                text-transform: capitalize;
            }
            
            .profile-image-container {
                position: relative;
                width: 37px;
                height: 37px;
                border-radius: 50%;
                overflow: hidden;
                border: 2px solid rgba(255, 255, 255, 0.3);
            }
            
            .profile-image {
                width: 100%;
                height: 100%;
                object-fit: cover;
                display: none;
            }
            
            .profile-icon {
                width: 100%;
                height: 100%;
                display: flex;
                align-items: center;
                justify-content: center;
                background: linear-gradient(135deg, #4895ef, #7209b7);
                color: white;
                font-size: 1.2rem;
            }
            
            .name-avatar {
                font-weight: 600;
                font-size: 0.9rem;
            }
            
            /* Login Button Styles */
            .login-button {
                text-decoration: none;
                color: inherit;
                display: none;
            }
            
            .login-btn {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                cursor: pointer;
                padding: 0.5rem 1rem;
                border-radius: 8px;
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                background: linear-gradient(135deg, #2ecc71, #27ae60);
                backdrop-filter: blur(10px);
                border: 1px solid rgba(255, 255, 255, 0.3);
                box-shadow: 0 2px 8px rgba(46, 204, 113, 0.3);
            }
            
            .login-btn:hover {
                background: linear-gradient(135deg, #27ae60, #219653);
                transform: translateY(-1px);
                box-shadow: 0 4px 12px rgba(46, 204, 113, 0.4);
            }
            
            .login-btn:active {
                transform: translateY(0);
                box-shadow: 0 2px 6px rgba(46, 204, 113, 0.3);
            }
            
            .login-btn i {
                font-size: 0.9rem;
            }
            
            .login-text {
                font-weight: 600;
                font-size: 0.85rem;
                letter-spacing: 0.3px;
            }
            
            /* Sidebar Styles */
            .app-sidebar {
                width: 265px;
                background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%);
                position: fixed;
                top: 50px;
                left: 0;
                bottom: 0;
                z-index: 1000;
                box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
                transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                overflow: hidden;
                display: flex;
                flex-direction: column;
                transform: translateX(-100%); /* Always start closed */
                border-right: 1px solid #e9ecef;
            }
            
            .sidebar-header {
                padding: 1.5rem 1.5rem 1rem;
                border-bottom: 1px solid #e9ecef;
                background: #ffffff;
            }
            
            .sidebar-logo {
                display: flex;
                align-items: center;
                gap: 0.75rem;
                font-weight: 700;
                color: #2b2d42;
                margin-bottom: 0.5rem;
            }
            
            .sidebar-logo img {
                width: 35px;
                height: 35px;
                border-radius: 8px;
            }
            
            .current-branch {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                padding: 0.5rem 0.75rem;
                background: rgba(67, 97, 238, 0.1);
                border-radius: 6px;
                font-size: 0.85rem;
                color: #4361ee;
                font-weight: 500;
            }
            
            .current-branch i {
                font-size: 0.8rem;
            }
            
            /* Sidebar Controls */
            .sidebar-controls {
                padding: 1rem 1.5rem;
                border-bottom: 1px solid #e9ecef;
                display: flex;
                flex-direction: column;
                gap: 0.5rem;
            }
            
            .refresh-btn, .branch-switch-btn, .theme-toggle-btn {
                width: 100%;
                display: flex;
                align-items: center;
                gap: 0.75rem;
                padding: 0.75rem;
                background: linear-gradient(135deg, #4361ee, #3a0ca3);
                border: none;
                border-radius: 8px;
                cursor: pointer;
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                box-shadow: 0 2px 8px rgba(67, 97, 238, 0.2);
                color: white;
            }
            
            .branch-switch-btn {
                background: linear-gradient(135deg, #7209b7, #560bad);
            }
            
            .theme-toggle-btn {
                background: linear-gradient(135deg, #f72585, #b5179e);
            }
            
            .refresh-btn:hover, .branch-switch-btn:hover, .theme-toggle-btn:hover {
                transform: translateY(-1px);
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
            }
            
            .refresh-btn:active, .branch-switch-btn:active, .theme-toggle-btn:active {
                transform: translateY(0);
                box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
            }
            
            .refresh-icon, .branch-icon, .theme-icon {
                width: 32px;
                height: 32px;
                background: rgba(255, 255, 255, 0.2);
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                border: 1px solid rgba(255, 255, 255, 0.3);
            }
            
            .refresh-icon i, .branch-icon i, .theme-icon i {
                font-size: 0.9rem;
                color: white;
            }
            
            .refresh-text, .branch-text, .theme-text {
                display: flex;
                flex-direction: column;
                align-items: flex-start;
                color: white;
            }
            
            .refresh-title, .branch-title, .theme-title {
                font-weight: 600;
                font-size: 0.85rem;
                margin-bottom: 0.1rem;
            }
            
            .refresh-subtitle, .branch-subtitle, .theme-subtitle {
                font-size: 0.7rem;
                opacity: 0.9;
                font-weight: 400;
            }
            
            .sidebar-nav {
                flex: 1;
                overflow-y: auto;
                padding: 1rem 0;
            }
            
            .sidebar-nav ul {
                list-style: none;
                padding: 0;
                margin: 0;
            }
            
            .sidebar-nav li {
                margin: 0.25rem 0;
            }
            
            .sidebar-nav a {
                display: flex;
                align-items: center;
                gap: 1rem;
                padding: 0.875rem 1.5rem;
                color: #920f09f3;
                text-decoration: none;
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                border-left: 4px solid transparent;
                position: relative;
                overflow: hidden;
            }
            
            .sidebar-nav a::before {
                content: '';
                position: absolute;
                left: 0;
                top: 0;
                height: 100%;
                width: 0;
                background: linear-gradient(90deg, #4895ef, transparent);
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                opacity: 0.1;
            }
            
            .sidebar-nav a:hover {
                background: rgba(67, 97, 238, 0.05);
                color: #4361ee;
                border-left-color: #4895ef;
            }
            
            .sidebar-nav a:hover::before {
                width: 100%;
            }
            
            .sidebar-nav li.active a {
                background: rgba(67, 97, 238, 0.1);
                color: #4361ee;
                border-left-color: #4361ee;
                font-weight: 600;
            }
            
            .nav-icon {
                width: 20px;
                height: 20px;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            }
            
            .sidebar-nav a:hover .nav-icon {
                transform: scale(1.1);
            }
            
            .nav-text {
                flex: 1;
                font-weight: 500;
                font-size: 0.9rem;
            }
            
            .nav-badge {
                background: #4361ee;
                color: white;
                padding: 0.25rem 0.5rem;
                border-radius: 12px;
                font-size: 0.75rem;
                font-weight: 600;
            }
            
            .divider {
                padding: 1rem 1.5rem 0.5rem;
            }
            
            .divider hr {
                border: none;
                border-top: 1px solid #e9ecef;
                margin: 0 0 0.5rem 0;
            }
            
            .divider-label {
                font-size: 0.75rem;
                font-weight: 600;
                color: #8d99ae;
                text-transform: uppercase;
                letter-spacing: 0.5px;
            }
            
            .h-logout-btn {
                color: #e74c3c !important;
            }
            
            .h-logout-btn:hover {
                color: #c0392b !important;
                border-left-color: #e74c3c !important;
            }
            
            .loading-nav {
                padding: 2rem;
                text-align: center;
            }
            
            .nav-loading {
                display: flex;
                align-items: center;
                gap: 0.75rem;
                color: #8d99ae;
                font-size: 0.9rem;
            }
            
            .sidebar-footer {
                padding: 1rem 1.5rem;
                border-top: 1px solid #e9ecef;
                background: #ffffff;
            }
            
            .app-version {
                font-size: 0.75rem;
                color: #8d99ae;
                margin-bottom: 0.5rem;
            }
            
            .app-status {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                font-size: 0.8rem;
                color: #8d99ae;
            }
            
            .online-dot {
                color: #2ecc71;
                font-size: 0.5rem;
            }
            
            /* Branch Selector Modal */
            .branch-selector-modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 2000;
                opacity: 0;
                visibility: hidden;
                transition: all 0.3s ease;
            }
            
            .branch-selector-modal.show {
                opacity: 1;
                visibility: visible;
            }
            
            .branch-selector-content {
                background: white;
                border-radius: 12px;
                padding: 0;
                width: 90%;
                max-width: 400px;
                box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
            }
            
            .branch-selector-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 1.5rem;
                border-bottom: 1px solid #e9ecef;
            }
            
            .branch-selector-header h3 {
                margin: 0;
                color: #2b2d42;
            }
            
            .close-branch-selector {
                background: none;
                border: none;
                font-size: 1.2rem;
                cursor: pointer;
                color: #8d99ae;
                padding: 0.5rem;
                border-radius: 50%;
                transition: all 0.3s ease;
            }
            
            .close-branch-selector:hover {
                background: #f8f9fa;
                color: #2b2d42;
            }
            
            .branch-list {
                padding: 1rem;
            }
            
            .branch-option {
                display: flex;
                align-items: center;
                gap: 1rem;
                padding: 1rem;
                border-radius: 8px;
                cursor: pointer;
                transition: all 0.3s ease;
                margin-bottom: 0.5rem;
            }
            
            .branch-option:hover {
                background: #f8f9fa;
            }
            
            .branch-option:last-child {
                margin-bottom: 0;
            }
            
            .branch-option i {
                width: 20px;
                text-align: center;
                color: #4361ee;
            }
            
            .branch-option.active {
                background: rgba(67, 97, 238, 0.1);
                color: #4361ee;
                font-weight: 500;
            }
            
            /* Sidebar open state */
            body.sidebar-open .app-sidebar {
                transform: translateX(0);
            }
            
            /* Main content - NO automatic margins in CSS, controlled by JavaScript */
            .main-content, main {
                transition: margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                min-height: 100vh;
                background: #f8f9fa;
                margin-left: 0; /* Controlled by JavaScript */
                margin-top: 0; /* Controlled by JavaScript */
            }
            
            /* Apply margin ONLY when sidebar is open on desktop */
            @media (min-width: 1024px) {
                body.sidebar-open .main-content,
                body.sidebar-open main {
                    margin-left: 265px; /* Only add margin when sidebar is open */
                }
            }
            
            /* Overlay styles */
            .sidebar-overlay {
                position: fixed;
                top: 50px;
                left: 0;
                right: 0;
                bottom: 0;
                background-color: rgba(0, 0, 0, 0.5);
                z-index: 998;
                opacity: 0;
                visibility: hidden;
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                backdrop-filter: blur(2px);
            }
            
            body.sidebar-open .sidebar-overlay {
                opacity: 1;
                visibility: visible;
            }
            
            /* Dark mode styles */
            body.dark-mode, body.dark-mode .main-content {
                background-color: #1a1a2e;
                color: #e8f4f8;
            }
            
            body.dark-mode .app-sidebar {
                background: linear-gradient(180deg, #2d3748 0%, #1a202c 100%);
                border-right-color: #2d3748;
            }
            
            body.dark-mode .sidebar-header,
            body.dark-mode .sidebar-footer {
                background: #2d3748;
                border-color: #4a5568;
            }
            
            body.dark-mode .sidebar-logo,
            body.dark-mode .sidebar-logo span {
                color: #e8f4f8;
            }
            
            body.dark-mode .current-branch {
                background: rgba(66, 153, 225, 0.2);
                color: #63b3ed;
            }
            
            body.dark-mode .sidebar-controls {
                border-color: #4a5568;
            }
            
            body.dark-mode .sidebar-nav a {
                color: #e8f4f8;
            }
            
            body.dark-mode .sidebar-nav a:hover {
                background: rgba(66, 153, 225, 0.1);
                color: #63b3ed;
            }
            
            body.dark-mode .sidebar-nav li.active a {
                background: rgba(66, 153, 225, 0.2);
                color: #63b3ed;
            }
            
            body.dark-mode .divider hr {
                border-color: #4a5568;
            }
            
            body.dark-mode .divider-label {
                color: #a0aec0;
            }
            
            body.dark-mode .branch-selector-content {
                background: #2d3748;
                color: #e8f4f8;
            }
            
            body.dark-mode .branch-selector-header {
                border-color: #4a5568;
            }
            
            body.dark-mode .branch-selector-header h3 {
                color: #e8f4f8;
            }
            
            body.dark-mode .close-branch-selector {
                color: #a0aec0;
            }
            
            body.dark-mode .close-branch-selector:hover {
                background: #4a5568;
                color: #e8f4f8;
            }
            
            body.dark-mode .branch-option:hover {
                background: #4a5568;
            }
            
            body.dark-mode .branch-option.active {
                background: rgba(66, 153, 225, 0.2);
                color: #63b3ed;
            }
            
            body.dark-mode .branch-option i {
                color: #63b3ed;
            }
            
            /* Responsive styles */
            @media (min-width: 1024px) {
                .app-sidebar {
                    transform: translateX(-100%); /* Always start closed on all devices */
                }
                
                /* When sidebar is open on desktop */
                body.sidebar-open .app-sidebar {
                    transform: translateX(0);
                }
                
                .sidebar-overlay {
                    display: none; /* No overlay on desktop */
                }
            }
            
            @media (max-width: 1023px) {
                body.sidebar-open .main-content,
                body.sidebar-open main {
                    margin-left: 0; /* No margin on mobile/tablet even when sidebar is open */
                }
                
                .user-info {
                    display: none;
                }
            }
            
            @media (max-width: 768px) {
                .app-header {
                    padding: 0 1rem;
                }
                
                .login-btn {
                    padding: 0.4rem 0.8rem;
                }
                
                .login-text {
                    font-size: 0.8rem;
                }
                
                .sidebar-controls {
                    padding: 0.75rem 1rem;
                }
                
                .refresh-btn, .branch-switch-btn, .theme-toggle-btn {
                    padding: 0.6rem;
                }
                
                .refresh-icon, .branch-icon, .theme-icon {
                    width: 28px;
                    height: 28px;
                }
                
                .refresh-icon i, .branch-icon i, .theme-icon i {
                    font-size: 0.8rem;
                }
            }

            @media (max-width: 480px) {
                .login-btn {
                    padding: 0.4rem 0.7rem;
                }
                
                .login-text {
                    font-size: 0.75rem;
                }
                
                .login-btn i {
                    font-size: 0.8rem;
                }
            }

            /* Scrollbar styling */
            .sidebar-nav::-webkit-scrollbar {
                width: 4px;
            }
            
            .sidebar-nav::-webkit-scrollbar-track {
                background: transparent;
            }
            
            .sidebar-nav::-webkit-scrollbar-thumb {
                background: #e9ecef;
                border-radius: 2px;
            }
            
            .sidebar-nav::-webkit-scrollbar-thumb:hover {
                background: #8d99ae;
            }
            
            body.dark-mode .sidebar-nav::-webkit-scrollbar-thumb {
                background: #4a5568;
            }
            
            body.dark-mode .sidebar-nav::-webkit-scrollbar-thumb:hover {
                background: #718096;
            }
        `;
        document.head.appendChild(style);
    }

    static bindEvents() {
        // Sidebar toggle
        document.addEventListener('click', (e) => {
            const toggleBtn = e.target.closest('.sidebar-toggle');
            if (toggleBtn) {
                this.toggleSidebar();
            }
        });
        
        // Close sidebar when clicking on overlay
        document.querySelector('.sidebar-overlay').addEventListener('click', () => {
            this.closeSidebar();
        });
        
        // Close sidebar when clicking on nav links on mobile
        if (window.innerWidth < 1024) {
            document.addEventListener('click', (e) => {
                if (e.target.closest('.app-sidebar a') && !e.target.closest('.h-logout-btn')) {
                    this.closeSidebar();
                }
            });
        }
        
        // Branch selection
        document.addEventListener('click', (e) => {
            const branchOption = e.target.closest('.branch-option');
            if (branchOption) {
                const branch = branchOption.getAttribute('data-branch');
                this.switchBranch(branch);
            }
        });
        
        // Handle window resize
        window.addEventListener('resize', () => {
            this.adjustMainContent();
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
            icon.className = document.body.classList.contains('sidebar-open') 
                ? 'fas fa-times' 
                : 'fas fa-bars';
        }
    }

    static updateMainContentMargin(isSidebarOpen) {
        const mainContent = document.querySelector('.main-content') || document.querySelector('main');
        
        if (mainContent) {
            if (isSidebarOpen && window.innerWidth >= 1024) {
                // Only apply margin on desktop when sidebar is open
                mainContent.style.marginLeft = '265px';
            } else {
                // Remove margin when sidebar is closed or on mobile/tablet
                mainContent.style.marginLeft = '0';
            }
        }
    }

    static highlightCurrentPage() {
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        document.querySelectorAll('.app-sidebar a').forEach(link => {
            const li = link.parentElement;
            if (link.getAttribute('href') === currentPage) {
                li.classList.add('active');
            } else {
                li.classList.remove('active');
            }
        });
    }

    static refreshPage() {
        // Add visual feedback
        const refreshBtn = document.querySelector('.refresh-btn');
        const refreshIcon = refreshBtn.querySelector('i');
        
        // Store original class
        const originalClass = refreshIcon.className;
        
        // Add spinning animation
        refreshIcon.className = 'fas fa-sync-alt fa-spin';
        refreshBtn.style.opacity = '0.8';
        refreshBtn.style.transform = 'scale(0.95)';
        
        // Check if we're in an iframe
        if (window.self !== window.top) {
            // We're in an iframe - refresh parent page
            setTimeout(() => {
                window.parent.location.reload();
            }, 500);
        } else {
            // We're in the main window - refresh current page
            setTimeout(() => {
                window.location.reload();
            }, 500);
        }
    }

    static getCurrentBranch() {
        return localStorage.getItem('selectedBranch') || 'cafe';
    }

    static getBranchDisplayName(branch) {
        const branchNames = {
            cafe: 'Cafe Branch',
            communication: 'Communication Branch',
            softDrink: 'Soft Drink Branch',
            electronics: 'Electronics Branch'
        };
        return branchNames[branch] || branch;
    }

    static showBranchSelector() {
        const modal = document.getElementById('branch-selector-modal');
        const currentBranch = this.getCurrentBranch();
        
        // Update active branch in selector
        document.querySelectorAll('.branch-option').forEach(option => {
            option.classList.remove('active');
            if (option.getAttribute('data-branch') === currentBranch) {
                option.classList.add('active');
            }
        });
        
        modal.classList.add('show');
    }

    static hideBranchSelector() {
        const modal = document.getElementById('branch-selector-modal');
        modal.classList.remove('show');
    }

    static switchBranch(branch) {
        // Save branch to localStorage
        localStorage.setItem('selectedBranch', branch);
        
        // Update current branch display
        const currentBranchElement = document.querySelector('.current-branch span');
        if (currentBranchElement) {
            currentBranchElement.textContent = this.getBranchDisplayName(branch);
        }
        
        this.hideBranchSelector();
        
        // Show success message
        this.showToast(`Switched to ${this.getBranchDisplayName(branch)}`, 'success');
        
        // Refresh the appropriate page
        if (window.self !== window.top) {
            // We're in an iframe - refresh parent page
            window.parent.location.reload();
        } else {
            // We're in the main window - refresh current page
            window.location.reload();
        }
    }

    static refreshContentForBranchChange() {
        // Check if we're in an iframe
        if (window.self !== window.top) {
            // We're in an iframe - refresh parent page
            window.parent.location.reload();
        } else {
            // We're in the main window - refresh current page
            window.location.reload();
        }
    }

    static debugFrameInfo() {
    console.log('=== Frame Debug Info ===');
    console.log('Window self:', window.self);
    console.log('Window top:', window.top);
    console.log('Window parent:', window.parent);
    console.log('Are we in iframe?', window.self !== window.top);
    
    try {
        console.log('Self origin:', window.self.location.origin);
        console.log('Parent origin:', window.parent.location.origin);
        console.log('Same origin?', window.self.location.origin === window.parent.location.origin);
        console.log('Parent URL:', window.parent.location.href);
    } catch (e) {
        console.log('Cross-origin error:', e.message);
    }
    console.log('========================');
}

// Update your refresh methods to include debugging
static refreshPage() {
    console.log('=== refreshPage called ===');
    this.debugFrameInfo();
    
    // Add visual feedback
    const refreshBtn = document.querySelector('.refresh-btn');
    const refreshIcon = refreshBtn.querySelector('i');
    
    // Store original class
    const originalClass = refreshIcon.className;
    
    // Add spinning animation
    refreshIcon.className = 'fas fa-sync-alt fa-spin';
    refreshBtn.style.opacity = '0.8';
    refreshBtn.style.transform = 'scale(0.95)';
    refreshBtn.style.pointerEvents = 'none';
    
    // Check if we're in an iframe
    if (window.self !== window.top) {
        console.log('Attempting to refresh parent page from iframe...');
        
        try {
            // Try multiple methods to refresh parent
            console.log('Method 1: Direct parent reload');
            window.parent.location.reload();
        } catch (e) {
            console.log('Method 1 failed:', e.message);
            
            try {
                console.log('Method 2: Using postMessage');
                window.parent.postMessage('REFRESH_PARENT', '*');
                
                // Fallback: refresh iframe after delay
                setTimeout(() => {
                    console.log('Fallback: Refreshing iframe');
                    window.location.reload();
                }, 1000);
            } catch (e2) {
                console.log('Method 2 failed:', e2.message);
                
                // Final fallback
                setTimeout(() => {
                    console.log('Final fallback: Refreshing iframe');
                    window.location.reload();
                }, 500);
            }
        }
    } else {
        console.log('Refreshing main window');
        setTimeout(() => {
            window.location.reload();
        }, 500);
    }
}

    static loadTheme() {
        const darkMode = localStorage.getItem('darkMode') === 'true';
        if (darkMode) {
            document.body.classList.add('dark-mode');
        }
        this.updateThemeIcon();
    }

    static updateThemeIcon() {
        const icon = document.querySelector('.theme-toggle-btn .theme-icon i');
        if (icon) {
            icon.className = document.body.classList.contains('dark-mode') 
                ? 'fas fa-sun' 
                : 'fas fa-moon';
        }
        
        // Update theme text
        const themeTitle = document.querySelector('.theme-title');
        if (themeTitle) {
            themeTitle.textContent = document.body.classList.contains('dark-mode') 
                ? 'Light Mode' 
                : 'Dark Mode';
        }
    }

    static applyDarkModeToAllPages(isDarkMode) {
        // Apply to current page
        if (isDarkMode) {
            document.body.classList.add('dark-mode');
        } else {
            document.body.classList.remove('dark-mode');
        }
        
        // Apply to iframes if any
        const iframes = document.querySelectorAll('iframe');
        iframes.forEach(iframe => {
            try {
                const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
                if (isDarkMode) {
                    iframeDoc.body.classList.add('dark-mode');
                } else {
                    iframeDoc.body.classList.remove('dark-mode');
                }
            } catch (e) {
                // Cross-origin iframe, can't access
                console.log('Cannot apply dark mode to cross-origin iframe');
            }
        });
        
        // If we're in an iframe, also update parent
        if (window.self !== window.top) {
            try {
                if (isDarkMode) {
                    window.parent.document.body.classList.add('dark-mode');
                } else {
                    window.parent.document.body.classList.remove('dark-mode');
                }
            } catch (e) {
                // Cross-origin parent, can't access
                console.log('Cannot apply dark mode to parent frame');
            }
        }
    }

    static showToast(message, type = 'success') {
        // Create toast element if it doesn't exist
        let toast = document.getElementById('global-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'global-toast';
            toast.style.cssText = `
                position: fixed;
                bottom: 20px;
                right: 20px;
                padding: 12px 20px;
                border-radius: 8px;
                color: white;
                font-weight: 500;
                z-index: 10000;
                opacity: 0;
                transition: opacity 0.3s ease;
                max-width: 300px;
            `;
            document.body.appendChild(toast);
        }
        
        // Set toast content and style
        toast.textContent = message;
        toast.className = `toast ${type}`;
        
        // Set background color based on type
        const colors = {
            success: '#2ecc71',
            error: '#e74c3c',
            warning: '#f39c12',
            info: '#3498db'
        };
        
        toast.style.backgroundColor = colors[type] || colors.info;
        
        // Show toast
        toast.style.opacity = '1';
        
        // Hide after 3 seconds
        setTimeout(() => {
            toast.style.opacity = '0';
        }, 3000);
    }

    static async logout() {
        try {
            await firebase.auth().signOut();
            window.location.href = 'login.html';
        } catch (error) {
            console.error('Error signing out:', error);
        }
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Check if Firebase is available
    if (typeof firebase !== 'undefined' && firebase.apps.length > 0) {
        DynamicHeaderSidebar.init();
    } else {
        // Wait for Firebase to initialize
        const checkFirebase = setInterval(() => {
            if (typeof firebase !== 'undefined' && firebase.apps.length > 0) {
                clearInterval(checkFirebase);
                DynamicHeaderSidebar.init();
            }
        }, 100);
    }
});

// Handle window resize on load
window.addEventListener('load', () => {
    // Ensure sidebar is closed and adjust margins on initial load
    DynamicHeaderSidebar.ensureSidebarClosed();
    DynamicHeaderSidebar.adjustMainContent();
});

// Export for global access
window.DynamicHeaderSidebar = DynamicHeaderSidebar;