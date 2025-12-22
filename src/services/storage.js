const STORAGE_KEY = 'finance-tracker-data';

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

export const saveAllData = (data) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
        console.error('Failed to save data:', e);
    }
};

export const exportToFile = (data) => {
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
