import { reactive, watch } from 'vue';
import storage from '../services/storage.js';

const createId = () =>
    globalThis.crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

const allData = storage.loadAllData();

const state = reactive({
    accounts: (allData.accounts || []).map((account, index) => ({
        id: account.id || createId(),
        createdAt: account.createdAt || new Date().toISOString(),
        name: account.name || `Account ${index + 1}`,
        balance: Number(account.balance || 0),
        type: account.type || 'checking',
        primary: Boolean(account.primary),
    })),
});

if (!state.accounts.some(account => account.primary) && state.accounts.length > 0) {
    state.accounts[0].primary = true;
}

watch(
    () => state.accounts,
    () => {
        const currentData = storage.loadAllData();
        currentData.accounts = state.accounts;
        storage.saveAllData(currentData);
    },
    { deep: true }
);

const ensureSinglePrimary = (id) => {
    state.accounts.forEach(account => {
        account.primary = account.id === id;
    });
};

const addAccount = (account) => {
    const newAccount = {
        id: createId(),
        createdAt: new Date().toISOString(),
        name: account?.name ?? '',
        balance: Number(account?.balance ?? 0),
        type: account?.type ?? 'checking',
        primary: Boolean(account?.primary),
    };
    if (!state.accounts.some(acc => acc.primary) && !newAccount.primary) {
        newAccount.primary = true;
    }
    state.accounts.push(newAccount);
    if (newAccount.primary) {
        ensureSinglePrimary(newAccount.id);
    }
};

const updateAccount = (id, updatedAccount) => {
    const index = state.accounts.findIndex(a => a.id === id);
    if (index !== -1) {
        state.accounts[index] = {
            ...state.accounts[index],
            ...updatedAccount,
            balance: Number(updatedAccount?.balance ?? state.accounts[index].balance),
        };
        if (updatedAccount?.primary) {
            ensureSinglePrimary(id);
        }
    }
};

const removeAccount = (id) => {
    const index = state.accounts.findIndex(a => a.id === id);
    if (index !== -1) {
        const [removed] = state.accounts.splice(index, 1);
        if (removed?.primary && state.accounts.length > 0) {
            ensureSinglePrimary(state.accounts[0].id);
        }
    }
};

const getAccounts = () => state.accounts;
const getAccountById = (id) => state.accounts.find(a => a.id === id);

export default {
    state,
    addAccount,
    updateAccount,
    removeAccount,
    getAccounts,
    getAccountById,
};
