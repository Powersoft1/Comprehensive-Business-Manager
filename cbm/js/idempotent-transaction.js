(function (global) {
    'use strict';

    const STORAGE_PREFIX = 'ccv-idempotent-operation:';

    function storageKey(namespace, userId) {
        return STORAGE_PREFIX + encodeURIComponent(namespace) + ':' + encodeURIComponent(userId);
    }

    function createId() {
        if (global.crypto && typeof global.crypto.randomUUID === 'function') {
            return global.crypto.randomUUID().replace(/-/g, '');
        }
        return Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
    }

    function readEntries(key) {
        const stored = global.localStorage.getItem(key);
        if (!stored) return [];
        const entries = JSON.parse(stored);
        return Array.isArray(entries) ? entries : [];
    }

    function getOperationId(namespace, userId, fingerprint) {
        if (!namespace || !userId || typeof fingerprint !== 'string') {
            throw new Error('A user, operation name, and transaction fingerprint are required.');
        }

        const key = storageKey(namespace, userId);
        const entries = readEntries(key);
        const existing = entries.find(entry => entry.fingerprint === fingerprint);
        if (existing && existing.id) return existing.id;

        const id = createId();
        entries.push({ fingerprint: fingerprint, id: id });
        global.localStorage.setItem(key, JSON.stringify(entries));
        return id;
    }

    function completeOperation(namespace, userId, fingerprint, id) {
        const key = storageKey(namespace, userId);
        const entries = readEntries(key).filter(entry =>
            entry.fingerprint !== fingerprint || entry.id !== id
        );
        if (entries.length) global.localStorage.setItem(key, JSON.stringify(entries));
        else global.localStorage.removeItem(key);
    }

    function run(markerRef, markerData, writeTransaction) {
        const firestore = global.DB && global.DB._firestore;
        if (!firestore || typeof firestore.runTransaction !== 'function') {
            return Promise.reject(new Error('Firestore transactions are unavailable.'));
        }

        return firestore.runTransaction(async transaction => {
            const marker = await transaction.get(markerRef);
            if (marker.exists) return { duplicate: true };

            await writeTransaction(transaction);
            transaction.set(markerRef, markerData);
            return { duplicate: false };
        });
    }

    global.IdempotentTransaction = {
        getOperationId: getOperationId,
        completeOperation: completeOperation,
        run: run
    };
})(window);
