import { reactive, watch } from 'vue';
import storage from '../services/storage.js';

const normalizeBucket = (value = '') => {
    const bucket = String(value).toLowerCase();
    if (bucket.includes('roth')) {
        return 'roth';
    }
    if (bucket.includes('401') || bucket.includes('retire')) {
        return 'retirement';
    }
    if (bucket === 'retirement') {
        return 'retirement';
    }
    if (bucket === 'roth') {
        return 'roth';
    }
    return 'taxable';
};

const normalizeInvestmentPlan = (plan = {}, existing = null) => ({
    id: existing?.id || plan.id || crypto.randomUUID(),
    createdAt: existing?.createdAt || plan.createdAt || new Date().toISOString(),
    name: plan.name || existing?.name || 'Investment Plan',
    bucket: normalizeBucket(plan.bucket || plan.type || existing?.bucket || 'taxable'),
    balance: Number(plan.balance ?? plan.startingBalance ?? existing?.balance ?? 0),
    recurringAmount: Number(plan.recurringAmount ?? plan.amount ?? existing?.recurringAmount ?? 0),
    frequency: (plan.frequency || existing?.frequency || 'monthly').toLowerCase(),
    startDate: plan.startDate || existing?.startDate || '',
});

const buildInitialPlans = (data) => {
    const legacyInvestments = Array.isArray(data.investments) ? data.investments : [];
    const legacySchedules = Array.isArray(data.scheduledInvestments) ? data.scheduledInvestments : [];

    const plans = legacyInvestments.map((investment) => normalizeInvestmentPlan(investment));

    legacySchedules.forEach((schedule, index) => {
        const recurringAmount = Number(schedule?.amount || 0);
        if (!recurringAmount) {
            return;
        }
        plans.push(
            normalizeInvestmentPlan({
                ...schedule,
                id: schedule.id || crypto.randomUUID(),
                name: schedule.name || `Recurring ${normalizeBucket(schedule.bucket || 'taxable')}-${index + 1}`,
                balance: Number(schedule.balance || 0),
                recurringAmount,
            })
        );
    });

    return plans;
};

const allData = storage.loadAllData();

const state = reactive({
    investments: buildInitialPlans(allData),
});

watch(
    () => state.investments,
    () => {
        const currentData = storage.loadAllData();
        currentData.investments = state.investments;
        currentData.scheduledInvestments = [];
        storage.saveAllData(currentData);
    },
    { deep: true }
);

const addInvestment = (investment) => {
    state.investments.push(normalizeInvestmentPlan(investment));
};

const updateInvestment = (id, updatedInvestment) => {
    const index = state.investments.findIndex((plan) => plan.id === id);
    if (index !== -1) {
        state.investments[index] = normalizeInvestmentPlan(updatedInvestment, state.investments[index]);
    }
};

const removeInvestment = (id) => {
    const index = state.investments.findIndex((plan) => plan.id === id);
    if (index !== -1) {
        state.investments.splice(index, 1);
    }
};

const getInvestments = () => state.investments;
const getInvestmentById = (id) => state.investments.find((plan) => plan.id === id);

export default {
    state,
    addInvestment,
    updateInvestment,
    removeInvestment,
    getInvestments,
    getInvestmentById,
};
