const STORAGE_KEY = 'finance-tracker-data';
const LAST_BACKUP_KEY = `${STORAGE_KEY}-last-backup`;
const BACKUP_INTERVAL_MS = 1000 * 60 * 30; // 30 minutes

const defaultData = {
    accounts: [],
    paychecks: [],
    bills: [],
    creditCards: [],
    investments: [],
    scheduledInvestments: [],
    extraPayments: [],
    scenarios: [],
    mortgages: [],
    loans: [],
    donations: []
};

export const loadAllData = () => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            return { ...defaultData, ...JSON.parse(raw) };
        }
    } catch (e) {
        console.error('Failed to load data:', e);
    }
    return { ...defaultData };
};

const triggerBackupDownload = (data) => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
        return;
    }
    try {
        const now = Date.now();
        const last = Number(localStorage.getItem(LAST_BACKUP_KEY) || 0);
        if (now - last < BACKUP_INTERVAL_MS) {
            return;
        }
        localStorage.setItem(LAST_BACKUP_KEY, String(now));

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const filename = 'finance-tracker-backup.json';
        if (window.navigator && window.navigator.msSaveOrOpenBlob) {
            window.navigator.msSaveOrOpenBlob(blob, filename);
            return;
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    } catch (err) {
        console.error('Failed to write backup file', err);
    }
};

export const saveAllData = (data) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        triggerBackupDownload(data);
    } catch (e) {
        console.error('Failed to save data:', e);
    }
};

export const exportToFile = (data) => {
    if (typeof window === 'undefined') {
        return;
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `finance-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
};

export const importFromFile = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                resolve({ ...defaultData, ...data });
            } catch (err) {
                reject(new Error('Invalid JSON file'));
            }
        };
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsText(file);
    });
};

export const clearData = () => {
    localStorage.removeItem(STORAGE_KEY);
};

export default {
    loadAllData,
    saveAllData,
    exportToFile,
    importFromFile,
    clearData,
};
