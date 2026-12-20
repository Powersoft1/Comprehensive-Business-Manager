// databridge-extension.js
// DataBridge Extension - Manages connection status, subscription, and user access
// Uses Realtime Database for DataBridge features

class DataBridgeExtension {
    constructor() {
        this.currentUser = null;
        this.userData = null;
        this.hasAccess = false;
        this.isConnected = false;
        this.isActive = false;
        this.isSubscribed = false;
        this.subscriptionData = null;
        this.connectionData = null;
        this.pendingRequest = null;
        this.modal = null;
        this.overlay = null;
        this.icon = null;
        this.isInitialized = false;
        this.currentPage = window.location.pathname.split('/').pop() || 'index.html';
        this.isInIframe = window !== window.top;
        this.rtdb = null;
        this.accessListener = null;
        this.connectionListener = null;
        this.subscriptionListener = null;
        this.requestListener = null;
        this.waitForDbCount = 0;
        this.maxWaitForDb = 30;
        this.authUnsubscribe = null;
        this.hasShownModal = false;
        this.activityInterval = null;
        this.dbOpsCounter = 0;
        this.quotaLimit = 10000;
        this.usageCount = 0;
        
        // Pages where DataBridge UI should be shown (not hidden in iframe)
        this.allowedPages = ['dashboard-menu.html', 'Dashboard-menu.html', 'admin-menu.html', 'saller-menu.html', 'seller-menu.html'];
        
        // Firestore tracking properties
        this.firestoreTracking = {
            isTracking: false,
            originalMethods: {},
            operationBuffer: [],
            bufferSize: 10,
            flushInterval: null,
            stats: {
                totalReads: 0,
                totalWrites: 0,
                totalUpdates: 0,
                totalDeletes: 0,
                todayReads: 0,
                todayWrites: 0,
                todayUpdates: 0,
                todayDeletes: 0,
                weekReads: 0,
                weekWrites: 0,
                weekUpdates: 0,
                weekDeletes: 0,
                lastUpdated: null
            }
        };
        
        // Collection tracking for detailed stats
        this.collectionStats = {};
        
        // Track if UI should be shown
        this.shouldShowUI = false;
        
        // Store original Firestore methods globally
        this._originalFirestoreMethods = {};
        this._isIntercepting = false;
    }

    async initialize() {
        // Determine if UI should be shown on this page
        this.shouldShowUI = this.allowedPages.includes(this.currentPage);
        
        // Only hide UI in iframes for non-allowed pages
        if (this.isInIframe && !this.shouldShowUI) {
            console.log('🔌 DataBridge: Page is in iframe and not in allowed list, hiding UI but tracking continues:', this.currentPage);
        } else if (!this.shouldShowUI) {
            console.log('🔌 DataBridge: Page not in allowed list, but tracking will continue:', this.currentPage);
        }

        console.log('🔌 DataBridge: Initializing for page:', this.currentPage);
        console.log('🔌 DataBridge: Show UI:', this.shouldShowUI, '| In iframe:', this.isInIframe);

        // ALWAYS setup Firestore tracking FIRST - before any operations happen
        this.setupFirestoreTracking();

        // First check if database is available
        if (!this.checkDatabaseAvailable()) {
            console.log('🔌 DataBridge: Database not available yet, waiting...');
            this.waitForDatabase();
            return;
        }

        // Get Realtime Database
        this.rtdb = this.getDatabase();

        if (!this.rtdb) {
            console.error('🔌 DataBridge: Realtime Database not available');
            if (this.shouldShowUI) {
                this.showModal('database_unavailable');
            }
            return;
        }

        // Wait for Firebase auth
        await this.waitForAuth();
        
        if (!this.currentUser) {
            console.log('🔌 DataBridge: No user logged in');
            if (this.shouldShowUI) {
                this.showModal('login_required');
                this.setupAuthListener();
            }
            return;
        }

        // Get user data from Firestore
        await this.getUserData();
        
        // Only load UI-related data if UI should be shown
        if (this.shouldShowUI) {
            // Load all data
            await this.loadAllData();
            
            // Setup realtime listeners
            this.setupListeners();
            
            // Setup activity tracking
            this.setupActivityTracking();
        }
        
        // Setup database operations tracking (always enabled)
        this.setupDbOpsTracking();
        
        this.isInitialized = true;
        console.log('🔌 DataBridge: Initialized successfully (UI visible:', this.shouldShowUI, ')');
    }

    // ============================================
    // FIRESTORE TRACKING METHODS - ALWAYS ACTIVE
    // ============================================

    setupFirestoreTracking() {
        if (this.firestoreTracking.isTracking) {
            console.log('🔌 DataBridge: Firestore tracking already active');
            return;
        }
        
        if (this._isIntercepting) {
            console.log('🔌 DataBridge: Already intercepting, skipping...');
            return;
        }
        
        this._isIntercepting = true;
        console.log('🔌 DataBridge: Setting up Firestore tracking...');
        
        // Try to intercept immediately
        this.interceptFirestoreMethods();
        
        // Also set up a listener for when Firestore becomes available
        let attempts = 0;
        const maxAttempts = 30;
        
        const checkAndIntercept = () => {
            attempts++;
            
            // Check if Firestore is available
            let firestoreAvailable = false;
            
            // Check for firebase.firestore()
            if (typeof firebase !== 'undefined') {
                if (firebase.firestore) {
                    try {
                        const fs = firebase.firestore();
                        if (fs) {
                            firestoreAvailable = true;
                            console.log('🔌 DataBridge: Firestore available via firebase.firestore()');
                        }
                    } catch (e) {
                        console.log('🔌 DataBridge: firebase.firestore() not ready yet');
                    }
                }
                if (!firestoreAvailable && firebase.app && firebase.app().firestore) {
                    try {
                        const fs = firebase.app().firestore();
                        if (fs) {
                            firestoreAvailable = true;
                            console.log('🔌 DataBridge: Firestore available via firebase.app().firestore()');
                        }
                    } catch (e) {
                        console.log('🔌 DataBridge: firebase.app().firestore() not ready yet');
                    }
                }
            }
            
            // Check for window.firebaseDb
            if (!firestoreAvailable && window.firebaseDb && window.firebaseDb.collection) {
                firestoreAvailable = true;
                console.log('🔌 DataBridge: Firestore available via window.firebaseDb');
            }
            
            if (firestoreAvailable) {
                console.log('🔌 DataBridge: Firestore detected, intercepting methods...');
                this.interceptFirestoreMethods();
                this.firestoreTracking.isTracking = true;
                this._isIntercepting = false;
                
                // Start flush interval
                if (this.firestoreTracking.flushInterval) {
                    clearInterval(this.firestoreTracking.flushInterval);
                }
                this.firestoreTracking.flushInterval = setInterval(() => {
                    this.flushOperationBuffer();
                }, 5000);
                
                console.log('🔌 DataBridge: Firestore tracking enabled successfully');
                return true;
            }
            
            if (attempts < maxAttempts) {
                setTimeout(checkAndIntercept, 500);
            } else {
                console.warn('🔌 DataBridge: Firestore not detected after ' + maxAttempts + ' attempts');
                this._isIntercepting = false;
            }
            return false;
        };
        
        // Start checking
        checkAndIntercept();
        
        // Also intercept when DOM is fully loaded
        if (document.readyState === 'complete') {
            // DOM already loaded, check again
            setTimeout(() => {
                this.interceptFirestoreMethods();
                this._isIntercepting = false;
            }, 100);
        } else {
            window.addEventListener('load', () => {
                console.log('🔌 DataBridge: Window loaded, checking Firestore again...');
                setTimeout(() => {
                    this.interceptFirestoreMethods();
                    this._isIntercepting = false;
                }, 200);
            });
        }
    }

    interceptFirestoreMethods() {
        try {
            console.log('🔌 DataBridge: Attempting to intercept Firestore methods...');
            let intercepted = false;
            
            // Method 1: Intercept firebase.firestore() - SAFELY
            if (typeof firebase !== 'undefined' && firebase.firestore) {
                if (!this._originalFirestoreMethods.firestore) {
                    this._originalFirestoreMethods.firestore = firebase.firestore;
                }
                
                // Override firebase.firestore() - preserve context
                const self = this;
                const originalFirestore = this._originalFirestoreMethods.firestore;
                
                firebase.firestore = function() {
                    console.log('🔌 DataBridge: firebase.firestore() called');
                    try {
                        // Call original with proper context
                        const fs = originalFirestore.call(firebase);
                        // Wrap the instance
                        return self.wrapFirestoreInstance(fs);
                    } catch (e) {
                        console.warn('🔌 DataBridge: Error calling firebase.firestore():', e);
                        // Return original if wrapping fails
                        return originalFirestore.call(firebase);
                    }
                };
                
                // Also intercept the app().firestore() method - SAFELY
                try {
                    if (firebase.app && firebase.app()) {
                        const app = firebase.app();
                        if (app.firestore && !app._databridgeWrapped) {
                            const originalAppFirestore = app.firestore;
                            app.firestore = function() {
                                console.log('🔌 DataBridge: app.firestore() called');
                                try {
                                    const fs = originalAppFirestore.call(this);
                                    return self.wrapFirestoreInstance(fs);
                                } catch (e) {
                                    console.warn('🔌 DataBridge: Error calling app.firestore():', e);
                                    return originalAppFirestore.call(this);
                                }
                            };
                            app._databridgeWrapped = true;
                        }
                    }
                } catch (e) {
                    console.warn('🔌 DataBridge: Error intercepting app.firestore():', e);
                }
                
                // Also intercept the existing instance if it exists - SAFELY
                try {
                    const existingFs = firebase.firestore();
                    if (existingFs && !existingFs._databridgeWrapped) {
                        this.wrapFirestoreInstance(existingFs);
                    }
                } catch (e) {
                    // Ignore - instance may not be ready yet
                }
                
                intercepted = true;
                console.log('🔌 DataBridge: firebase.firestore() intercepted');
            }
            
            // Method 2: Intercept window.firebaseDb
            if (window.firebaseDb && window.firebaseDb.collection) {
                if (!this._originalFirestoreMethods.firebaseDb) {
                    this._originalFirestoreMethods.firebaseDb = {
                        collection: window.firebaseDb.collection
                    };
                }
                
                this.interceptFirebaseDbWrapper();
                intercepted = true;
                console.log('🔌 DataBridge: window.firebaseDb intercepted');
            }
            
            // Method 3: Try to get Firestore instance directly and wrap it - SAFELY
            if (typeof firebase !== 'undefined') {
                try {
                    if (firebase.firestore) {
                        const fs = firebase.firestore();
                        if (fs && !fs._databridgeWrapped) {
                            this.wrapFirestoreInstance(fs);
                            intercepted = true;
                            console.log('🔌 DataBridge: Existing Firestore instance wrapped');
                        }
                    }
                } catch (e) {
                    // Ignore - instance may not be ready yet
                }
            }
            
            if (!intercepted) {
                console.warn('🔌 DataBridge: No Firestore methods intercepted yet, will retry...');
                // Schedule a retry
                setTimeout(() => {
                    this.interceptFirestoreMethods();
                    this._isIntercepting = false;
                }, 1000);
            } else {
                this._isIntercepting = false;
            }
            
            return intercepted;
            
        } catch (error) {
            console.error('🔌 DataBridge: Error intercepting Firestore methods:', error);
            this._isIntercepting = false;
            return false;
        }
    }

    wrapFirestoreInstance(firestore) {
        if (!firestore) return firestore;
        if (firestore._databridgeWrapped) {
            console.log('🔌 DataBridge: Firestore instance already wrapped');
            return firestore;
        }
        
        try {
            console.log('🔌 DataBridge: Wrapping Firestore instance...');
            
            // Store original collection method
            if (!this._originalFirestoreMethods.collection) {
                this._originalFirestoreMethods.collection = firestore.collection.bind(firestore);
            }

            // Override collection method - preserve context
            const self = this;
            const originalCollection = this._originalFirestoreMethods.collection;
            
            firestore.collection = function(collectionPath) {
                console.log('🔌 DataBridge: Collection accessed:', collectionPath);
                let collectionRef;
                try {
                    // Call original with proper context
                    collectionRef = originalCollection.call(this, collectionPath);
                } catch (e) {
                    // Fallback if original method fails
                    try {
                        collectionRef = firestore.collection(collectionPath);
                    } catch (e2) {
                        console.warn('🔌 DataBridge: Error getting collection:', collectionPath, e2);
                        return null;
                    }
                }
                
                // Wrap the collection reference
                return self.wrapCollectionRef(collectionRef, collectionPath);
            };

            // Override batch method if it exists - preserve context
            if (firestore.batch) {
                const originalBatch = firestore.batch;
                firestore.batch = function() {
                    const batch = originalBatch.call(this);
                    const originalCommit = batch.commit;
                    const self = this;
                    batch.commit = async (...args) => {
                        console.log('🔌 DataBridge: Batch commit executed');
                        const result = await originalCommit.call(batch, ...args);
                        self.trackFirestoreOperation('batch', 'batch', { operations: batch._operations || [] });
                        return result;
                    };
                    return batch;
                };
            }

            // Override runTransaction method if it exists - preserve context
            if (firestore.runTransaction) {
                const originalRunTransaction = firestore.runTransaction;
                const self = this;
                firestore.runTransaction = async (updateFunction, options) => {
                    console.log('🔌 DataBridge: Transaction executed');
                    const result = await originalRunTransaction.call(firestore, async (transaction) => {
                        const wrappedTransaction = self.wrapTransaction(transaction);
                        return updateFunction(wrappedTransaction);
                    }, options);
                    self.trackFirestoreOperation('transaction', 'transaction', { success: true });
                    return result;
                };
            }

            firestore._databridgeWrapped = true;
            console.log('🔌 DataBridge: Firestore instance wrapped successfully');
            return firestore;

        } catch (error) {
            console.error('🔌 DataBridge: Error wrapping Firestore instance:', error);
            return firestore;
        }
    }

    wrapCollectionRef(collectionRef, collectionPath) {
        if (!collectionRef) return collectionRef;
        if (collectionRef._databridgeWrapped) return collectionRef;

        try {
            console.log('🔌 DataBridge: Wrapping collection:', collectionPath);

            const self = this;

            // Intercept get() method for reads
            const originalGet = collectionRef.get;
            collectionRef.get = async function(...args) {
                console.log('🔌 DataBridge: GET operation on:', collectionPath);
                self.trackFirestoreOperation('read', collectionPath, { method: 'get', args: args });
                const result = await originalGet.call(this, ...args);
                return result;
            };

            // Intercept add() method for writes
            const originalAdd = collectionRef.add;
            collectionRef.add = async function(data, ...args) {
                console.log('🔌 DataBridge: ADD operation on:', collectionPath);
                const result = await originalAdd.call(this, data, ...args);
                self.trackFirestoreOperation('write', collectionPath, { data, docId: result.id, method: 'add' });
                return result;
            };

            // Intercept doc() method
            const originalDoc = collectionRef.doc;
            collectionRef.doc = function(docId) {
                const docRef = originalDoc.call(this, docId);
                return self.wrapDocRef(docRef, collectionPath, docId);
            };

            // Intercept where() method for queries
            const originalWhere = collectionRef.where;
            if (originalWhere) {
                collectionRef.where = function(...args) {
                    const queryRef = originalWhere.call(this, ...args);
                    return self.wrapQueryRef(queryRef, collectionPath);
                };
            }

            // Intercept orderBy() method
            const originalOrderBy = collectionRef.orderBy;
            if (originalOrderBy) {
                collectionRef.orderBy = function(...args) {
                    const queryRef = originalOrderBy.call(this, ...args);
                    return self.wrapQueryRef(queryRef, collectionPath);
                };
            }

            // Intercept limit() method
            const originalLimit = collectionRef.limit;
            if (originalLimit) {
                collectionRef.limit = function(...args) {
                    const queryRef = originalLimit.call(this, ...args);
                    return self.wrapQueryRef(queryRef, collectionPath);
                };
            }

            collectionRef._databridgeWrapped = true;
            return collectionRef;

        } catch (error) {
            console.error('🔌 DataBridge: Error wrapping collection ref:', error);
            return collectionRef;
        }
    }

    wrapQueryRef(queryRef, collectionPath) {
        if (!queryRef) return queryRef;
        if (queryRef._databridgeWrapped) return queryRef;

        try {
            const self = this;
            const originalGet = queryRef.get;
            queryRef.get = async function(...args) {
                console.log('🔌 DataBridge: QUERY GET on:', collectionPath);
                self.trackFirestoreOperation('read', collectionPath, { method: 'query', args: args });
                const result = await originalGet.call(this, ...args);
                return result;
            };

            queryRef._databridgeWrapped = true;
            return queryRef;
        } catch (error) {
            return queryRef;
        }
    }

    wrapDocRef(docRef, collectionPath, docId) {
        if (!docRef) return docRef;
        if (docRef._databridgeWrapped) return docRef;

        try {
            const self = this;

            // Intercept set() method
            const originalSet = docRef.set;
            docRef.set = async function(data, options, ...args) {
                console.log('🔌 DataBridge: SET on:', collectionPath, docId);
                const result = await originalSet.call(this, data, options, ...args);
                const operation = options && options.merge ? 'update' : 'write';
                self.trackFirestoreOperation(operation, collectionPath, { data, docId, options, method: 'set' });
                return result;
            };

            // Intercept update() method
            const originalUpdate = docRef.update;
            docRef.update = async function(data, ...args) {
                console.log('🔌 DataBridge: UPDATE on:', collectionPath, docId);
                const result = await originalUpdate.call(this, data, ...args);
                self.trackFirestoreOperation('update', collectionPath, { data, docId, method: 'update' });
                return result;
            };

            // Intercept delete() method
            const originalDelete = docRef.delete;
            docRef.delete = async function(...args) {
                console.log('🔌 DataBridge: DELETE on:', collectionPath, docId);
                const result = await originalDelete.call(this, ...args);
                self.trackFirestoreOperation('delete', collectionPath, { docId, method: 'delete' });
                return result;
            };

            // Intercept get() method for doc
            const originalGet = docRef.get;
            docRef.get = async function(...args) {
                console.log('🔌 DataBridge: DOC GET on:', collectionPath, docId);
                self.trackFirestoreOperation('read', collectionPath, { docId, method: 'doc_get' });
                const result = await originalGet.call(this, ...args);
                return result;
            };

            docRef._databridgeWrapped = true;
            return docRef;
        } catch (error) {
            return docRef;
        }
    }

    wrapTransaction(transaction) {
        const self = this;
        const wrapped = {
            get: async (docRef) => {
                const result = await transaction.get(docRef);
                self.trackFirestoreOperation('read', docRef.path || 'unknown', { transaction: true });
                return result;
            },
            set: (docRef, data, options) => {
                self.trackFirestoreOperation('write', docRef.path || 'unknown', { data, options, transaction: true });
                return transaction.set(docRef, data, options);
            },
            update: (docRef, data) => {
                self.trackFirestoreOperation('update', docRef.path || 'unknown', { data, transaction: true });
                return transaction.update(docRef, data);
            },
            delete: (docRef) => {
                self.trackFirestoreOperation('delete', docRef.path || 'unknown', { transaction: true });
                return transaction.delete(docRef);
            }
        };
        return wrapped;
    }

    interceptFirebaseDbWrapper() {
        try {
            const db = window.firebaseDb;
            if (!db || db._databridgeWrapped) return;

            console.log('🔌 DataBridge: Intercepting window.firebaseDb...');

            const self = this;
            const originalCollection = db.collection;
            
            db.collection = function(path) {
                console.log('🔌 DataBridge: window.firebaseDb collection:', path);
                const collectionRef = originalCollection.call(this, path);
                
                // Intercept get() method for reads
                const originalGet = collectionRef.get;
                collectionRef.get = async function(...args) {
                    self.trackFirestoreOperation('read', path, { method: 'get' });
                    return originalGet.call(this, ...args);
                };

                // Intercept add() method for writes
                const originalAdd = collectionRef.add;
                collectionRef.add = async function(data, ...args) {
                    const result = await originalAdd.call(this, data, ...args);
                    self.trackFirestoreOperation('write', path, { data, docId: result.id, method: 'add' });
                    return result;
                };

                // Intercept doc() for document operations
                const originalDoc = collectionRef.doc;
                collectionRef.doc = function(docId) {
                    const docRef = originalDoc.call(this, docId);
                    
                    const originalSet = docRef.set;
                    docRef.set = async function(data, options, ...args) {
                        const result = await originalSet.call(this, data, options, ...args);
                        const operation = options && options.merge ? 'update' : 'write';
                        self.trackFirestoreOperation(operation, path, { data, docId, options, method: 'set' });
                        return result;
                    };

                    const originalUpdate = docRef.update;
                    docRef.update = async function(data, ...args) {
                        const result = await originalUpdate.call(this, data, ...args);
                        self.trackFirestoreOperation('update', path, { data, docId, method: 'update' });
                        return result;
                    };

                    const originalDelete = docRef.delete;
                    docRef.delete = async function(...args) {
                        const result = await originalDelete.call(this, ...args);
                        self.trackFirestoreOperation('delete', path, { docId, method: 'delete' });
                        return result;
                    };

                    const originalGet = docRef.get;
                    docRef.get = async function(...args) {
                        self.trackFirestoreOperation('read', path, { docId, method: 'doc_get' });
                        return originalGet.call(this, ...args);
                    };

                    return docRef;
                };

                return collectionRef;
            };

            db._databridgeWrapped = true;
            console.log('🔌 DataBridge: window.firebaseDb wrapped successfully');

        } catch (error) {
            console.error('🔌 DataBridge: Error intercepting FirebaseDb wrapper:', error);
        }
    }

    trackFirestoreOperation(operationType, collectionPath, details = {}) {
        try {
            console.log('🔌 DataBridge: Tracking operation:', operationType, 'on:', collectionPath);
            
            // Update stats regardless of user or access
            this.updateFirestoreStats(operationType);
            
            // Update collection stats
            this.updateCollectionStats(collectionPath, operationType);
            
            // Create operation record
            const operation = {
                uid: this.currentUser?.uid || 'anonymous',
                email: this.currentUser?.email || 'anonymous',
                fullName: this.userData?.fullName || this.currentUser?.displayName || 'Unknown',
                branch: this.userData?.branch || 'Unknown',
                role: this.userData?.role || 'Unknown',
                operationType: operationType,
                collection: collectionPath,
                details: details,
                timestamp: new Date().toISOString(),
                page: this.currentPage,
                isInIframe: this.isInIframe,
                hasAccess: this.hasAccess || false
            };

            // Add to buffer for batching
            this.firestoreTracking.operationBuffer.push(operation);
            
            // Flush if buffer is full
            if (this.firestoreTracking.operationBuffer.length >= this.firestoreTracking.bufferSize) {
                this.flushOperationBuffer();
            }

            // Update usage count (only if user has access)
            if (this.currentUser && this.hasAccess) {
                this.usageCount++;
                if (this.rtdb) {
                    this.rtdb.ref('databridge_stats/quota').update({
                        usage: this.usageCount,
                        limit: this.quotaLimit,
                        lastUpdated: new Date().toISOString()
                    });
                }
            }

        } catch (error) {
            console.error('🔌 DataBridge: Error tracking Firestore operation:', error);
        }
    }

    updateFirestoreStats(operationType) {
        const stats = this.firestoreTracking.stats;
        const today = new Date().toDateString();
        const weekStart = new Date();
        weekStart.setDate(weekStart.getDate() - weekStart.getDay());

        // Reset daily/weekly stats if needed
        if (stats.lastUpdated) {
            const lastUpdate = new Date(stats.lastUpdated);
            if (lastUpdate.toDateString() !== today) {
                stats.todayReads = 0;
                stats.todayWrites = 0;
                stats.todayUpdates = 0;
                stats.todayDeletes = 0;
            }
            if (lastUpdate < weekStart) {
                stats.weekReads = 0;
                stats.weekWrites = 0;
                stats.weekUpdates = 0;
                stats.weekDeletes = 0;
            }
        }

        // Update counts
        switch(operationType) {
            case 'read':
                stats.totalReads = (stats.totalReads || 0) + 1;
                stats.todayReads = (stats.todayReads || 0) + 1;
                stats.weekReads = (stats.weekReads || 0) + 1;
                break;
            case 'write':
                stats.totalWrites = (stats.totalWrites || 0) + 1;
                stats.todayWrites = (stats.todayWrites || 0) + 1;
                stats.weekWrites = (stats.weekWrites || 0) + 1;
                break;
            case 'update':
                stats.totalUpdates = (stats.totalUpdates || 0) + 1;
                stats.todayUpdates = (stats.todayUpdates || 0) + 1;
                stats.weekUpdates = (stats.weekUpdates || 0) + 1;
                break;
            case 'delete':
                stats.totalDeletes = (stats.totalDeletes || 0) + 1;
                stats.todayDeletes = (stats.todayDeletes || 0) + 1;
                stats.weekDeletes = (stats.weekDeletes || 0) + 1;
                break;
        }

        stats.lastUpdated = new Date().toISOString();
        
        // Log current stats for debugging
        console.log('🔌 DataBridge: Current stats:', {
            totalReads: stats.totalReads,
            totalWrites: stats.totalWrites,
            totalUpdates: stats.totalUpdates,
            totalDeletes: stats.totalDeletes
        });
    }

    updateCollectionStats(collectionPath, operationType) {
        if (!this.collectionStats[collectionPath]) {
            this.collectionStats[collectionPath] = {
                reads: 0,
                writes: 0,
                updates: 0,
                deletes: 0
            };
        }

        const stats = this.collectionStats[collectionPath];
        switch(operationType) {
            case 'read': stats.reads = (stats.reads || 0) + 1; break;
            case 'write': stats.writes = (stats.writes || 0) + 1; break;
            case 'update': stats.updates = (stats.updates || 0) + 1; break;
            case 'delete': stats.deletes = (stats.deletes || 0) + 1; break;
        }
    }

    async flushOperationBuffer() {
        if (this.firestoreTracking.operationBuffer.length === 0) return;

        const operations = [...this.firestoreTracking.operationBuffer];
        this.firestoreTracking.operationBuffer = [];

        try {
            if (!this.rtdb) {
                console.log('🔌 DataBridge: RTDB not available, keeping operations in memory');
                this.firestoreTracking.operationBuffer = [...operations, ...this.firestoreTracking.operationBuffer];
                return;
            }

            // Save bulk operations to Realtime Database
            const batchRef = this.rtdb.ref('databridge_db_ops_batch/' + Date.now());
            await batchRef.set({
                operations: operations,
                count: operations.length,
                timestamp: new Date().toISOString(),
                page: this.currentPage
            });

            // Update master stats
            await this.saveMasterStats();

            // Save individual operations for detailed tracking
            for (const op of operations) {
                const opRef = this.rtdb.ref('databridge_db_ops/' + (op.uid || 'anonymous') + '/' + Date.now() + '_' + Math.random().toString(36).substr(2, 6));
                await opRef.set(op);
            }

            // Update collection stats
            await this.saveCollectionStats();

            console.log(`🔌 DataBridge: Flushed ${operations.length} operations to RTDB`);

        } catch (error) {
            console.error('🔌 DataBridge: Error flushing operation buffer:', error);
            // Re-add operations to buffer on failure
            this.firestoreTracking.operationBuffer = [...operations, ...this.firestoreTracking.operationBuffer];
        }
    }

    async saveMasterStats() {
        try {
            const stats = this.firestoreTracking.stats;
            const statsRef = this.rtdb.ref('databridge_stats/operations');
            
            await statsRef.update({
                totalReads: stats.totalReads || 0,
                totalWrites: stats.totalWrites || 0,
                totalUpdates: stats.totalUpdates || 0,
                totalDeletes: stats.totalDeletes || 0,
                todayReads: stats.todayReads || 0,
                todayWrites: stats.todayWrites || 0,
                todayUpdates: stats.todayUpdates || 0,
                todayDeletes: stats.todayDeletes || 0,
                weekReads: stats.weekReads || 0,
                weekWrites: stats.weekWrites || 0,
                weekUpdates: stats.weekUpdates || 0,
                weekDeletes: stats.weekDeletes || 0,
                lastUpdated: stats.lastUpdated || new Date().toISOString()
            });

            // Also update user-specific stats
            if (this.currentUser) {
                const userStatsRef = this.rtdb.ref('databridge_user_stats/' + this.currentUser.uid);
                await userStatsRef.update({
                    totalReads: stats.totalReads || 0,
                    totalWrites: stats.totalWrites || 0,
                    totalUpdates: stats.totalUpdates || 0,
                    totalDeletes: stats.totalDeletes || 0,
                    lastUpdated: stats.lastUpdated || new Date().toISOString()
                });
            }

        } catch (error) {
            console.error('🔌 DataBridge: Error saving master stats:', error);
        }
    }

    async saveCollectionStats() {
        try {
            for (const [collection, stats] of Object.entries(this.collectionStats)) {
                const collectionRef = this.rtdb.ref('databridge_collection_stats/' + collection.replace(/[\/.#$]/g, '_'));
                await collectionRef.update({
                    reads: stats.reads || 0,
                    writes: stats.writes || 0,
                    updates: stats.updates || 0,
                    deletes: stats.deletes || 0,
                    lastUpdated: new Date().toISOString()
                });
            }
        } catch (error) {
            console.error('🔌 DataBridge: Error saving collection stats:', error);
        }
    }

    // ============================================
    // EXISTING METHODS (Preserved)
    // ============================================

    checkDatabaseAvailable() {
        if (typeof firebase !== 'undefined') {
            if (firebase.database) {
                try {
                    const db = firebase.database();
                    if (db) return true;
                } catch (e) {}
            }
            if (firebase.app && firebase.app()) {
                try {
                    const db = firebase.app().database();
                    if (db) return true;
                } catch (e) {}
            }
        }
        return false;
    }

    getDatabase() {
        try {
            if (typeof firebase !== 'undefined') {
                if (firebase.database) return firebase.database();
                if (firebase.app && firebase.app()) {
                    try { return firebase.app().database(); } catch (e) {}
                }
            }
            return null;
        } catch (e) {
            return null;
        }
    }

    waitForDatabase() {
        this.waitForDbCount++;
        if (this.waitForDbCount > this.maxWaitForDb) {
            if (this.shouldShowUI) {
                this.showModal('database_unavailable');
            }
            return;
        }
        setTimeout(() => {
            if (this.checkDatabaseAvailable()) {
                this.initialize();
            } else {
                this.waitForDatabase();
            }
        }, 1000);
    }

    waitForAuth() {
        return new Promise((resolve) => {
            if (window.firebaseAuth) {
                const user = window.firebaseAuth.currentUser;
                if (user) {
                    this.currentUser = user;
                    resolve();
                    return;
                }
            }

            if (typeof firebase !== 'undefined' && firebase.auth) {
                try {
                    const auth = firebase.auth();
                    if (auth) {
                        const user = auth.currentUser;
                        if (user) {
                            this.currentUser = user;
                            resolve();
                            return;
                        }
                        const unsubscribe = auth.onAuthStateChanged((user) => {
                            if (user) {
                                this.currentUser = user;
                                unsubscribe();
                                resolve();
                            }
                        });
                        setTimeout(() => { unsubscribe(); resolve(); }, 5000);
                        return;
                    }
                } catch (e) {}
            }

            const checkAuth = setInterval(() => {
                if (window.firebaseAuth) {
                    const user = window.firebaseAuth.currentUser;
                    if (user) {
                        this.currentUser = user;
                        clearInterval(checkAuth);
                        resolve();
                        return;
                    }
                }
                if (typeof firebase !== 'undefined' && firebase.auth) {
                    try {
                        const auth = firebase.auth();
                        if (auth) {
                            const user = auth.currentUser;
                            if (user) {
                                this.currentUser = user;
                                clearInterval(checkAuth);
                                resolve();
                                return;
                            }
                        }
                    } catch (e) {}
                }
            }, 500);

            setTimeout(() => { clearInterval(checkAuth); resolve(); }, 10000);
        });
    }

    setupAuthListener() {
        if (this.authUnsubscribe) this.authUnsubscribe();

        let auth = null;
        try {
            if (window.firebaseAuth) auth = window.firebaseAuth;
            else if (typeof firebase !== 'undefined' && firebase.auth) auth = firebase.auth();
        } catch (e) {}

        if (auth) {
            this.authUnsubscribe = auth.onAuthStateChanged((user) => {
                if (user) {
                    this.currentUser = user;
                    this.hasShownModal = false;
                    this.removeAccessModal();
                    if (!this.isInitialized) this.initialize();
                    else if (this.shouldShowUI) this.loadAllData();
                } else {
                    this.currentUser = null;
                    this.hasShownModal = false;
                    this.removeAccessModal();
                    this.removeIcon();
                    if (this.shouldShowUI) {
                        this.showModal('login_required');
                    }
                }
            });
        }
    }

    async getUserData() {
        if (!this.currentUser) return;
        
        try {
            if (window.firebaseDb && window.firebaseDb.collection) {
                const doc = await window.firebaseDb.collection('users').doc(this.currentUser.uid).get();
                if (doc.exists) {
                    this.userData = doc.data();
                    this.userData.uid = this.currentUser.uid;
                    return;
                }
            }
            
            if (this.rtdb) {
                const snapshot = await this.rtdb.ref('users/' + this.currentUser.uid).once('value');
                if (snapshot.exists()) {
                    this.userData = snapshot.val();
                    this.userData.uid = this.currentUser.uid;
                    return;
                }
            }
            
            this.userData = {
                uid: this.currentUser.uid,
                fullName: this.currentUser.displayName || this.currentUser.email || 'User',
                email: this.currentUser.email,
                branch: 'Unknown'
            };
        } catch (error) {
            this.userData = {
                uid: this.currentUser.uid,
                fullName: this.currentUser.displayName || this.currentUser.email || 'User',
                email: this.currentUser.email,
                branch: 'Unknown'
            };
        }
    }

    async loadAllData() {
        if (!this.currentUser || !this.rtdb) return;

        try {
            // 1. Load connection settings
            const connSnapshot = await this.rtdb.ref('databridge_connection/settings').once('value');
            if (connSnapshot.exists()) {
                this.connectionData = connSnapshot.val();
                this.isConnected = this.connectionData.status === 'connected' || this.connectionData.status === 'active';
                this.isActive = this.connectionData.status === 'active';
            } else {
                this.isConnected = false;
                this.isActive = false;
            }

            // Check if connection is skipped
            if (this.connectionData && this.connectionData.status === 'paused') {
                console.log('🔌 DataBridge: Connection is paused, hiding extension');
                this.removeAccessModal();
                this.removeIcon();
                return;
            }

            // 2. Load subscription
            const subSnapshot = await this.rtdb.ref('databridge_subscriptions/general').once('value');
            if (subSnapshot.exists()) {
                this.subscriptionData = subSnapshot.val();
                const expiryDate = new Date(this.subscriptionData.expiryDate);
                this.isSubscribed = expiryDate > new Date();
            } else {
                this.isSubscribed = false;
            }

            // 3. Check user access
            const accessSnapshot = await this.rtdb.ref('databridge_access/' + this.currentUser.uid).once('value');
            if (accessSnapshot.exists()) {
                const data = accessSnapshot.val();
                this.hasAccess = data.hasAccess === true;
                this.accessData = data;
                if (data.status === 'deactivated') {
                    this.hasAccess = false;
                }
            } else {
                this.hasAccess = false;
                await this.checkPendingRequest();
            }

            // 4. Load quota and usage
            const quotaSnapshot = await this.rtdb.ref('databridge_stats/quota').once('value');
            if (quotaSnapshot.exists()) {
                const quotaData = quotaSnapshot.val();
                this.quotaLimit = quotaData.limit || 10000;
                this.usageCount = quotaData.usage || 0;
            }

            this.updateUI();

        } catch (error) {
            console.error('🔌 DataBridge: Error loading data:', error);
            setTimeout(() => this.loadAllData(), 3000);
        }
    }

    async checkPendingRequest() {
        try {
            const snapshot = await this.rtdb.ref('databridge_requests/' + this.currentUser.uid).once('value');
            if (snapshot.exists()) {
                this.pendingRequest = snapshot.val();
                this.pendingRequest.uid = this.currentUser.uid;
            }
        } catch (error) {}
    }

    updateUI() {
        // Don't show UI if not allowed
        if (!this.shouldShowUI) {
            this.removeAccessModal();
            this.removeIcon();
            return;
        }

        if (this.connectionData && this.connectionData.status === 'paused') {
            console.log('🔌 DataBridge: Connection paused, hiding UI');
            this.removeAccessModal();
            this.removeIcon();
            return;
        }

        this.hasShownModal = false;
        
        if (!this.isConnected) {
            this.showModal('not_connected');
            return;
        }

        if (this.isConnected && !this.isActive) {
            this.showModal('connected_not_active');
            return;
        }

        if (this.isConnected && this.isActive && !this.isSubscribed) {
            this.showModal('subscription_expired');
            return;
        }

        if (this.isConnected && this.isActive && this.isSubscribed) {
            if (this.hasAccess) {
                this.removeAccessModal();
                this.showConnectedIcon();
                this.trackActivity('online');
                this.trackDbOperation('read', 'page_view');
            } else {
                this.showModal('request_access');
            }
        }
    }

    setupListeners() {
        if (!this.currentUser || !this.rtdb) return;

        this.rtdb.ref('databridge_connection/settings').on('value', (snapshot) => {
            if (snapshot.exists()) {
                this.connectionData = snapshot.val();
                this.isConnected = this.connectionData.status === 'connected' || this.connectionData.status === 'active';
                this.isActive = this.connectionData.status === 'active';
                this.hasShownModal = false;
                this.updateUI();
            } else {
                this.isConnected = false;
                this.isActive = false;
                this.hasShownModal = false;
                this.updateUI();
            }
        });

        this.rtdb.ref('databridge_subscriptions/general').on('value', (snapshot) => {
            if (snapshot.exists()) {
                this.subscriptionData = snapshot.val();
                const expiryDate = new Date(this.subscriptionData.expiryDate);
                this.isSubscribed = expiryDate > new Date();
                this.hasShownModal = false;
                this.updateUI();
            } else {
                this.isSubscribed = false;
                this.hasShownModal = false;
                this.updateUI();
            }
        });

        this.rtdb.ref('databridge_access/' + this.currentUser.uid).on('value', (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.val();
                this.hasAccess = data.hasAccess === true;
                this.accessData = data;
                if (data.status === 'deactivated') {
                    this.hasAccess = false;
                }
                this.hasShownModal = false;
                this.updateUI();
            } else {
                this.hasAccess = false;
                this.hasShownModal = false;
                this.updateUI();
            }
        });

        this.rtdb.ref('databridge_requests/' + this.currentUser.uid).on('value', (snapshot) => {
            if (snapshot.exists()) {
                this.pendingRequest = snapshot.val();
                this.pendingRequest.uid = this.currentUser.uid;
                this.hasShownModal = false;
                if (this.pendingRequest?.status === 'rejected') {
                    this.showModal('request_rejected');
                } else if (this.pendingRequest?.status === 'pending') {
                    this.showModal('request_access');
                }
            }
        });

        this.rtdb.ref('databridge_stats/quota').on('value', (snapshot) => {
            if (snapshot.exists()) {
                const quotaData = snapshot.val();
                this.quotaLimit = quotaData.limit || 10000;
                this.usageCount = quotaData.usage || 0;
            }
        });

        if (!this.authUnsubscribe) {
            this.setupAuthListener();
        }
    }

    setupActivityTracking() {
        if (!this.currentUser || !this.hasAccess) return;

        this.trackActivity('online');

        window.addEventListener('beforeunload', () => {
            this.trackActivity('offline');
            // Flush any pending operations before page unload
            this.flushOperationBuffer();
        });

        if (this.activityInterval) clearInterval(this.activityInterval);
        this.activityInterval = setInterval(() => {
            if (this.hasAccess && this.isSubscribed && this.isActive) {
                this.trackActivity('online');
                // Periodically flush operations
                this.flushOperationBuffer();
            }
        }, 30000);
    }

    setupDbOpsTracking() {
        // Legacy tracking method - preserved for compatibility
        if (window.firebaseDb) {
            const originalCollection = window.firebaseDb.collection;
            if (originalCollection) {
                window.firebaseDb.collection = function(path) {
                    const collectionRef = originalCollection.call(this, path);
                    const originalGet = collectionRef.get;
                    const originalAdd = collectionRef.add;
                    const originalSet = collectionRef.doc ? collectionRef.doc().set : null;
                    const originalUpdate = collectionRef.doc ? collectionRef.doc().update : null;
                    const originalDelete = collectionRef.doc ? collectionRef.doc().delete : null;

                    if (originalGet) {
                        collectionRef.get = async function() {
                            this.trackDbOperation('read');
                            return originalGet.call(this);
                        }.bind(this);
                    }

                    if (originalAdd) {
                        collectionRef.add = async function(data) {
                            this.trackDbOperation('write');
                            return originalAdd.call(this, data);
                        }.bind(this);
                    }

                    return collectionRef;
                }.bind(this);
            }
        }
    }

    trackActivity(status) {
        if (!this.currentUser || !this.hasAccess || !this.rtdb) return;

        try {
            const activityData = {
                uid: this.currentUser.uid,
                email: this.currentUser.email,
                fullName: this.userData?.fullName || 'Unknown',
                branch: this.userData?.branch || 'Unknown',
                role: this.userData?.role || 'Unknown',
                status: status,
                currentPage: this.currentPage,
                lastSeen: new Date().toISOString(),
                subscription: this.subscriptionData || null,
                isActive: this.isActive,
                isSubscribed: this.isSubscribed,
                // Include Firestore stats in activity
                firestoreStats: this.firestoreTracking.stats
            };

            this.rtdb.ref('databridge_activities/' + this.currentUser.uid).update(activityData);
        } catch (error) {}
    }

    trackDbOperation(operation, details) {
        if (!this.currentUser || !this.hasAccess || !this.rtdb) return;

        try {
            this.dbOpsCounter++;
            
            const opsData = {
                uid: this.currentUser.uid,
                email: this.currentUser.email,
                fullName: this.userData?.fullName || 'Unknown',
                operation: operation,
                details: details || 'page_action',
                timestamp: new Date().toISOString(),
                page: this.currentPage,
                isInIframe: this.isInIframe
            };

            this.rtdb.ref('databridge_db_ops/' + this.currentUser.uid + '/' + Date.now()).set(opsData);

            const statsRef = this.rtdb.ref('databridge_stats/operations');
            statsRef.transaction((currentStats) => {
                if (!currentStats) {
                    currentStats = {
                        totalReads: 0,
                        totalWrites: 0,
                        totalUpdates: 0,
                        totalDeletes: 0,
                        todayReads: 0,
                        todayWrites: 0,
                        todayUpdates: 0,
                        todayDeletes: 0,
                        weekReads: 0,
                        weekWrites: 0,
                        weekUpdates: 0,
                        weekDeletes: 0
                    };
                }

                const today = new Date().toDateString();
                const weekStart = new Date();
                weekStart.setDate(weekStart.getDate() - weekStart.getDay());

                switch(operation) {
                    case 'read':
                        currentStats.totalReads = (currentStats.totalReads || 0) + 1;
                        currentStats.todayReads = (currentStats.todayReads || 0) + 1;
                        currentStats.weekReads = (currentStats.weekReads || 0) + 1;
                        break;
                    case 'write':
                        currentStats.totalWrites = (currentStats.totalWrites || 0) + 1;
                        currentStats.todayWrites = (currentStats.todayWrites || 0) + 1;
                        currentStats.weekWrites = (currentStats.weekWrites || 0) + 1;
                        break;
                    case 'update':
                        currentStats.totalUpdates = (currentStats.totalUpdates || 0) + 1;
                        currentStats.todayUpdates = (currentStats.todayUpdates || 0) + 1;
                        currentStats.weekUpdates = (currentStats.weekUpdates || 0) + 1;
                        break;
                    case 'delete':
                        currentStats.totalDeletes = (currentStats.totalDeletes || 0) + 1;
                        currentStats.todayDeletes = (currentStats.todayDeletes || 0) + 1;
                        currentStats.weekDeletes = (currentStats.weekDeletes || 0) + 1;
                        break;
                }

                currentStats.lastUpdated = new Date().toISOString();
                return currentStats;
            });

            this.usageCount++;
            this.rtdb.ref('databridge_stats/quota').update({
                usage: this.usageCount,
                limit: this.quotaLimit,
                lastUpdated: new Date().toISOString()
            });

        } catch (error) {}
    }

    showModal(type) {
        // Only show modal if UI is allowed
        if (!this.shouldShowUI) return;
        
        if (this.hasShownModal && type !== 'login_required') {
            return;
        }
        
        if (this.connectionData && this.connectionData.status === 'paused') {
            return;
        }

        this.removeAccessModal();

        this.overlay = document.createElement('div');
        this.overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.85);
            z-index: 999999;
            display: flex;
            align-items: center;
            justify-content: center;
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
        `;

        this.modal = document.createElement('div');
        this.modal.style.cssText = `
            background: white;
            border-radius: 20px;
            padding: 40px;
            max-width: 500px;
            width: 90%;
            box-shadow: 0 30px 80px rgba(0, 0, 0, 0.5);
            animation: slideUp 0.4s ease;
            text-align: center;
            position: relative;
            overflow: hidden;
        `;

        if (!document.getElementById('databridge-styles')) {
            const style = document.createElement('style');
            style.id = 'databridge-styles';
            style.textContent = `
                @keyframes slideUp {
                    from { transform: translateY(30px); opacity: 0; }
                    to { transform: translateY(0); opacity: 1; }
                }
            `;
            document.head.appendChild(style);
        }

        let icon = '', iconColor = '', title = '', message = '', buttonHtml = '';

        switch(type) {
            case 'login_required':
                icon = 'fa-sign-in-alt';
                iconColor = '#4a6cf7';
                title = 'Login Required';
                message = 'Please login to use the DataBridge extension.';
                buttonHtml = `
                    <button onclick="window.location.href='login.html'" style="
                        width: 100%;
                        padding: 14px;
                        background: linear-gradient(135deg, #4a6cf7, #3a5bd9);
                        color: white;
                        border: none;
                        border-radius: 12px;
                        font-size: 16px;
                        font-weight: 600;
                        cursor: pointer;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        gap: 10px;
                        margin-top: 15px;
                    ">
                        <i class="fas fa-sign-in-alt"></i> Go to Login
                    </button>
                `;
                break;

            case 'database_unavailable':
                icon = 'fa-database';
                iconColor = '#ef4444';
                title = 'Database Not Available';
                message = 'The Realtime Database is not available. Please check your connection and try again.';
                break;

            case 'not_connected':
                icon = 'fa-plug';
                iconColor = '#ef4444';
                title = 'DataBridge Extension Not Connected';
                message = 'The DataBridge extension is not connected. Please connect the extension from the admin panel.';
                break;

            case 'connected_not_active':
                icon = 'fa-clock';
                iconColor = '#f59e0b';
                title = 'DataBridge Extension Connected (Inactive)';
                message = 'The DataBridge extension is connected but not active. Please activate the extension from the admin panel.';
                break;

            case 'subscription_expired':
                icon = 'fa-clock';
                iconColor = '#ef4444';
                title = 'Subscription Expired';
                message = 'The DataBridge subscription has expired. Please renew the subscription from the admin panel.';
                break;

            case 'request_access':
                const isPending = this.pendingRequest && this.pendingRequest.status === 'pending';
                icon = 'fa-lock';
                iconColor = '#f59e0b';
                title = 'Access Required';
                message = isPending ? 'Your access request is pending approval from the administrator.' : 'You need access to use the DataBridge extension. Request access from the administrator.';
                
                if (!isPending) {
                    buttonHtml = `
                        <button id="requestAccessBtn" style="
                            width: 100%;
                            padding: 14px;
                            background: linear-gradient(135deg, #4a6cf7, #3a5bd9);
                            color: white;
                            border: none;
                            border-radius: 12px;
                            font-size: 16px;
                            font-weight: 600;
                            cursor: pointer;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            gap: 10px;
                            margin-top: 15px;
                        ">
                            <i class="fas fa-paper-plane"></i> Request Access
                        </button>
                        <div id="requestStatus" style="margin-top: 15px; font-size: 13px; color: #6c7a8a; display: none;">
                            <i class="fas fa-spinner fa-spin"></i> Request sent. Waiting for approval...
                        </div>
                    `;
                } else {
                    buttonHtml = `
                        <div style="background: #fef9c3; border-radius: 10px; padding: 12px; border: 1px solid #f59e0b; margin-top: 15px;">
                            <div style="display: flex; align-items: center; gap: 10px;">
                                <i class="fas fa-clock" style="color: #f59e0b; font-size: 20px;"></i>
                                <div style="text-align: left;">
                                    <div style="font-weight: 600; color: #854d0e;">Waiting for Approval</div>
                                    <div style="font-size: 12px; color: #6c7a8a;">Requested: ${new Date(this.pendingRequest.timestamp).toLocaleString()}</div>
                                </div>
                            </div>
                        </div>
                    `;
                }
                break;

            case 'request_rejected':
                icon = 'fa-times-circle';
                iconColor = '#ef4444';
                title = 'Access Denied';
                message = 'Your access request was denied. You can request again.';
                buttonHtml = `
                    <button id="requestAccessBtn" style="
                        width: 100%;
                        padding: 14px;
                        background: linear-gradient(135deg, #4a6cf7, #3a5bd9);
                        color: white;
                        border: none;
                        border-radius: 12px;
                        font-size: 16px;
                        font-weight: 600;
                        cursor: pointer;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        gap: 10px;
                        margin-top: 15px;
                    ">
                        <i class="fas fa-paper-plane"></i> Request Again
                    </button>
                `;
                break;
        }

        const userDisplayName = this.userData?.fullName || this.currentUser?.email || 'Not Logged In';
        const userEmail = this.currentUser?.email || 'Not Logged In';
        const statusText = this.isActive ? 'Active' : (this.isConnected ? 'Connected' : 'Disconnected');
        const statusColor = this.isActive ? '#22c55e' : (this.isConnected ? '#f59e0b' : '#ef4444');

        this.modal.innerHTML = `
            <div style="margin-bottom: 20px;">
                <div style="width: 80px; height: 80px; margin: 0 auto 15px; background: linear-gradient(135deg, ${iconColor}, ${iconColor}cc); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 40px; color: white;">
                    <i class="fas ${icon}"></i>
                </div>
                <h2 style="color: #1a2b4a; margin-bottom: 10px; font-size: 22px;">${title}</h2>
                <p style="color: #6c7a8a; font-size: 14px; line-height: 1.6;">${message}</p>
            </div>
            <div style="background: #f8fafc; border-radius: 12px; padding: 15px; margin-bottom: 20px; text-align: left; font-size: 13px;">
                <div style="display: flex; justify-content: space-between; padding: 5px 0; border-bottom: 1px solid #e9edf3;">
                    <span style="color: #6c7a8a;">User</span>
                    <span style="color: #1a2b4a; font-weight: 500;">${userDisplayName}</span>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 5px 0; border-bottom: 1px solid #e9edf3;">
                    <span style="color: #6c7a8a;">Email</span>
                    <span style="color: #1a2b4a; font-weight: 500;">${userEmail}</span>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 5px 0;">
                    <span style="color: #6c7a8a;">Status</span>
                    <span style="color: ${statusColor}; font-weight: 500;">${statusText}</span>
                </div>
            </div>
            ${buttonHtml}
        `;

        this.overlay.appendChild(this.modal);
        document.body.appendChild(this.overlay);
        this.hasShownModal = true;

        const requestBtn = this.modal.querySelector('#requestAccessBtn');
        if (requestBtn) {
            requestBtn.addEventListener('click', () => this.sendAccessRequest());
        }

        if (this.pendingRequest && this.pendingRequest.status === 'pending') {
            const statusDiv = this.modal.querySelector('#requestStatus');
            if (statusDiv) {
                const reqBtn = this.modal.querySelector('#requestAccessBtn');
                if (reqBtn) reqBtn.style.display = 'none';
                statusDiv.style.display = 'block';
                statusDiv.innerHTML = `
                    <i class="fas fa-clock"></i> Request pending approval from administrator.
                    <br><span style="font-size: 12px;">Requested: ${new Date(this.pendingRequest.timestamp).toLocaleString()}</span>
                `;
            }
        }
    }

    async sendAccessRequest() {
        if (!this.currentUser || !this.rtdb) return;

        const requestBtn = this.modal?.querySelector('#requestAccessBtn');
        const statusDiv = this.modal?.querySelector('#requestStatus');

        if (requestBtn) {
            requestBtn.disabled = true;
            requestBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        }

        try {
            const requestData = {
                uid: this.currentUser.uid,
                email: this.currentUser.email,
                fullName: this.userData?.fullName || 'Unknown',
                branch: this.userData?.branch || 'Unknown',
                role: this.userData?.role || 'Unknown',
                deviceInfo: navigator.userAgent,
                platform: navigator.platform,
                timestamp: new Date().toISOString(),
                status: 'pending',
                page: this.currentPage
            };

            await this.rtdb.ref('databridge_requests/' + this.currentUser.uid).set(requestData);
            this.pendingRequest = requestData;

            if (requestBtn) requestBtn.style.display = 'none';
            if (statusDiv) {
                statusDiv.style.display = 'block';
                statusDiv.innerHTML = `
                    <i class="fas fa-spinner fa-spin"></i> Request sent. Waiting for approval...
                    <br><span style="font-size: 12px;">Requested: ${new Date().toLocaleString()}</span>
                `;
            }

        } catch (error) {
            if (requestBtn) {
                requestBtn.innerHTML = '<i class="fas fa-exclamation-circle"></i> Failed to send. Try again.';
                requestBtn.disabled = false;
                setTimeout(() => {
                    requestBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Request Access';
                    requestBtn.disabled = false;
                }, 3000);
            }
        }
    }

    showConnectedIcon() {
        // Only show icon if UI is allowed
        if (!this.shouldShowUI) return;
        
        if (this.connectionData && this.connectionData.status === 'paused') {
            this.removeIcon();
            return;
        }

        this.removeIcon();

        this.icon = document.createElement('div');
        this.icon.style.cssText = `
            position: fixed;
            top: 10px;
            right: 10px;
            z-index: 99999;
            background: linear-gradient(135deg, #22c55e, #16a34a);
            color: white;
            padding: 10px;
            border-radius: 50%;
            width: 44px;
            height: 44px;
            box-shadow: 0 8px 30px rgba(34, 197, 94, 0.3);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 18px;
            cursor: pointer;
            transition: all 0.3s ease;
            animation: slideUp 0.5s ease;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            user-select: none;
            border: 2px solid rgba(255, 255, 255, 0.2);
        `;

        this.icon.innerHTML = `
            <i class="fas fa-plug"></i>
            <i class="fas fa-check-circle" style="font-size: 12px; position: absolute; bottom: -2px; right: -2px; background: white; border-radius: 50%; color: #22c55e;"></i>
        `;

        this.icon.title = 'DataBridge Extension Connected';

        this.icon.addEventListener('click', () => {
            this.showConnectionInfo();
        });

        document.body.appendChild(this.icon);
    }

    showConnectionInfo() {
        if (!this.shouldShowUI) return;
        
        const existingPopup = document.querySelector('.databridge-popup');
        if (existingPopup) existingPopup.remove();

        const popup = document.createElement('div');
        popup.className = 'databridge-popup';
        popup.style.cssText = `
            position: fixed;
            top: 60px;
            right: 10px;
            z-index: 99998;
            background: white;
            border-radius: 16px;
            padding: 20px;
            width: 320px;
            max-width: 90vw;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
            animation: slideUp 0.3s ease;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        `;

        const expiryDate = this.subscriptionData?.expiryDate ? new Date(this.subscriptionData.expiryDate) : null;
        const timeLeft = expiryDate ? this.getTimeLeft(expiryDate) : 'Unknown';

        // Get Firestore stats
        const stats = this.firestoreTracking.stats;
        const totalOps = (stats.totalReads || 0) + (stats.totalWrites || 0) + (stats.totalUpdates || 0) + (stats.totalDeletes || 0);

        popup.innerHTML = `
            <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 15px; padding-bottom: 12px; border-bottom: 2px solid #f0f4fa;">
                <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #22c55e, #16a34a); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 18px;">
                    <i class="fas fa-plug"></i>
                </div>
                <div>
                    <div style="font-weight: 600; color: #1a2b4a;">DataBridge Pro</div>
                    <div style="font-size: 12px; color: #22c55e;">● Connected & Active</div>
                </div>
            </div>
            <div style="font-size: 13px; color: #4a5a6a; line-height: 1.6;">
                <div style="display: flex; justify-content: space-between; padding: 4px 0;">
                    <span>User:</span>
                    <span style="font-weight: 500; color: #1a2b4a;">${this.userData?.fullName || this.currentUser?.email || 'Unknown'}</span>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 4px 0;">
                    <span>Branch:</span>
                    <span style="font-weight: 500; color: #1a2b4a;">${this.userData?.branch || 'N/A'}</span>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 4px 0;">
                    <span>Status:</span>
                    <span style="font-weight: 500; color: #22c55e;">Active</span>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 4px 0;">
                    <span>Time Left:</span>
                    <span style="font-weight: 500; color: ${this.isSubscribed ? '#22c55e' : '#ef4444'};">${timeLeft}</span>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 4px 0; border-top: 1px solid #f0f4fa; margin-top: 4px; padding-top: 8px;">
                    <span>Usage:</span>
                    <span style="font-weight: 500; color: #4a6cf7;">${this.usageCount} / ${this.quotaLimit}</span>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 4px 0;">
                    <span>Total Ops:</span>
                    <span style="font-weight: 500; color: #4a6cf7;">${totalOps}</span>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 4px 0; font-size: 11px; color: #6c7a8a;">
                    <span>Reads: ${stats.totalReads || 0}</span>
                    <span>Writes: ${stats.totalWrites || 0}</span>
                    <span>Updates: ${stats.totalUpdates || 0}</span>
                    <span>Deletes: ${stats.totalDeletes || 0}</span>
                </div>
            </div>
            <button id="closePopup" style="
                width: 100%;
                margin-top: 12px;
                padding: 8px;
                background: #f0f4fa;
                border: none;
                border-radius: 8px;
                color: #4a5a6a;
                cursor: pointer;
                font-size: 13px;
                font-weight: 500;
                transition: background 0.3s;
            ">Close</button>
        `;

        document.body.appendChild(popup);

        popup.querySelector('#closePopup').addEventListener('click', () => {
            popup.remove();
        });

        setTimeout(() => {
            document.addEventListener('click', function closePopup(e) {
                if (!popup.contains(e.target) && e.target !== this.icon) {
                    popup.remove();
                    document.removeEventListener('click', closePopup);
                }
            }.bind(this));
        }, 100);
    }

    getTimeLeft(expiryDate) {
        const now = new Date();
        const diff = expiryDate.getTime() - now.getTime();
        if (diff <= 0) return 'Expired';
        const days = Math.floor(diff / (86400000));
        const hours = Math.floor((diff % 86400000) / 3600000);
        const minutes = Math.floor((diff % 3600000) / 60000);
        if (days > 0) return `${days}d ${hours}h ${minutes}m`;
        if (hours > 0) return `${hours}h ${minutes}m`;
        return `${minutes}m`;
    }

    removeAccessModal() {
        if (this.overlay && this.overlay.parentNode) {
            this.overlay.parentNode.removeChild(this.overlay);
        }
        this.overlay = null;
        this.modal = null;
    }

    removeIcon() {
        if (this.icon && this.icon.parentNode) {
            this.icon.parentNode.removeChild(this.icon);
        }
        this.icon = null;
    }

    destroy() {
        if (this.activityInterval) clearInterval(this.activityInterval);
        if (this.authUnsubscribe) this.authUnsubscribe();
        if (this.firestoreTracking.flushInterval) {
            clearInterval(this.firestoreTracking.flushInterval);
            this.flushOperationBuffer();
        }
        this.removeAccessModal();
        this.removeIcon();
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    console.log('🔌 DataBridge: DOM loaded, initializing...');
    
    let checkCount = 0;
    const maxChecks = 30;
    
    const checkDb = setInterval(() => {
        checkCount++;
        
        if (typeof firebase !== 'undefined' && firebase.database) {
            if (window.firebaseAuth || (firebase.auth && firebase.auth())) {
                clearInterval(checkDb);
                window.databridgeExtension = new DataBridgeExtension();
                window.databridgeExtension.initialize();
                return;
            }
        }
        
        if (window.firebaseDb && window.firebaseAuth) {
            clearInterval(checkDb);
            window.databridgeExtension = new DataBridgeExtension();
            window.databridgeExtension.initialize();
            return;
        }
        
        if (checkCount >= maxChecks) {
            clearInterval(checkDb);
            window.databridgeExtension = new DataBridgeExtension();
            window.databridgeExtension.initialize();
        }
    }, 500);
});

console.log('🔌 DataBridge: Extension script loaded');