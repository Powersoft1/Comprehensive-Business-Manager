(function (global) {
    'use strict';

    function isDateString(value) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return false;
        const date = new Date(value + 'T00:00:00.000Z');
        return !isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
    }

    function nextDate(value) {
        if (!isDateString(value)) return '';
        const date = new Date(value + 'T00:00:00.000Z');
        date.setUTCDate(date.getUTCDate() + 1);
        return date.toISOString().slice(0, 10);
    }

    function localDateString(date) {
        return [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, '0'),
            String(date.getDate()).padStart(2, '0')
        ].join('-');
    }

    function isCurrentDateCheckedOut(latestDate) {
        if (!isDateString(latestDate)) return false;
        const now = new Date();
        return latestDate === localDateString(now) ||
            latestDate === now.toISOString().slice(0, 10);
    }

    function subscribe(onState, onError) {
        if (!global.DB || typeof global.DB.getFinanceCheckups !== 'function') {
            throw new Error('Finance checkup history is unavailable.');
        }

        return global.DB.getFinanceCheckups()
            .orderBy('date', 'desc')
            .limit(1)
            .onSnapshot({ includeMetadataChanges: true }, function (snapshot) {
                let latestDate = '';
                if (!snapshot.empty) {
                    const doc = snapshot.docs[0];
                    const data = doc.data() || {};
                    latestDate = typeof data.date === 'string' ? data.date.slice(0, 10) : doc.id;
                    if (!isDateString(latestDate)) {
                        onError(new Error('The saved checkout has an invalid business date.'));
                        return;
                    }
                }

                onState({
                    latestDate: latestDate,
                    ready: !!(snapshot.metadata && !snapshot.metadata.fromCache)
                });
            }, onError);
    }

    function isAllowed(value, latestDate, ready) {
        if (!isDateString(value)) return false;
        const today = new Date().toISOString().slice(0, 10);
        if (isCurrentDateCheckedOut(latestDate)) return false;
        if (value > today || (latestDate && value <= latestDate)) return false;
        if (!ready) return false;
        return true;
    }

    global.BackdatingDate = {
        subscribe: subscribe,
        nextDate: nextDate,
        isCurrentDateCheckedOut: isCurrentDateCheckedOut,
        isAllowed: isAllowed
    };
})(window);
