import { reactive, watch } from 'vue';
import storage from '../services/storage.js';

const allData = storage.loadAllData();

const state = reactive({
    paychecks: allData.paychecks || [],
});

// Auto-save on changes
watch(
    () => state.paychecks,
    () => {
        const currentData = storage.loadAllData();
        currentData.paychecks = state.paychecks;
        storage.saveAllData(currentData);
    },
    { deep: true }
);

const addPaycheck = (paycheck) => {
    state.paychecks.push({
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        source: paycheck?.source || 'Income',
        amount: Number(paycheck?.amount ?? 0),
        cadence: paycheck?.cadence ?? 'monthly',
        nextPayDate: paycheck?.nextPayDate || new Date().toISOString().split('T')[0],
        depositTargets: (paycheck?.depositTargets || []).map(target => ({
            accountId: target.accountId,
            percentage: Number(target.percentage || 0),
        })),
    });
};

const updatePaycheck = (id, updatedPaycheck) => {
    const index = state.paychecks.findIndex(p => p.id === id);
    if (index !== -1) {
        state.paychecks[index] = {
            ...state.paychecks[index],
            ...updatedPaycheck,
            amount: Number(updatedPaycheck?.amount ?? state.paychecks[index].amount),
            depositTargets: (updatedPaycheck?.depositTargets ?? state.paychecks[index].depositTargets ?? []).map(target => ({
                accountId: target.accountId,
                percentage: Number(target.percentage || 0),
            })),
        };
    }
};

const removePaycheck = (id) => {
    const index = state.paychecks.findIndex(p => p.id === id);
    if (index !== -1) {
        state.paychecks.splice(index, 1);
    }
};

const getPaychecks = () => state.paychecks;
const getPaycheckById = (id) => state.paychecks.find(p => p.id === id);

export default {
    state,
    addPaycheck,
    updatePaycheck,
    removePaycheck,
    getPaychecks,
    getPaycheckById,
};
