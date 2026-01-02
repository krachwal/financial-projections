import { reactive, watch } from 'vue';
import storage from '../services/storage.js';

const createId = () =>
    globalThis.crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

const allData = storage.loadAllData();

const state = reactive({
    mortgages: allData.mortgages || [],
});

watch(
    () => state.mortgages,
    () => {
        const currentData = storage.loadAllData();
        currentData.mortgages = state.mortgages;
        storage.saveAllData(currentData);
    },
    { deep: true }
);

const addMortgage = (mortgage) => {
    state.mortgages.push({
        id: createId(),
        createdAt: new Date().toISOString(),
        name: mortgage?.name || 'Mortgage',
        principalBalance: Number(mortgage?.principalBalance ?? 0),
        interestRate: Number(mortgage?.interestRate ?? 0),
        monthlyPayment: Number(mortgage?.monthlyPayment ?? 0),
        propertyTaxMonthly: Number(mortgage?.propertyTaxMonthly ?? 0),
        insuranceMonthly: Number(mortgage?.insuranceMonthly ?? 0),
        nextPaymentDate: mortgage?.nextPaymentDate || new Date().toISOString().split('T')[0],
        exclude: Boolean(mortgage?.exclude),
    });
};

const updateMortgage = (id, updatedMortgage) => {
    const index = state.mortgages.findIndex((m) => m.id === id);
    if (index !== -1) {
        state.mortgages[index] = {
            ...state.mortgages[index],
            ...updatedMortgage,
            principalBalance: Number(updatedMortgage?.principalBalance ?? state.mortgages[index].principalBalance),
            interestRate: Number(updatedMortgage?.interestRate ?? state.mortgages[index].interestRate),
            monthlyPayment: Number(updatedMortgage?.monthlyPayment ?? state.mortgages[index].monthlyPayment),
            propertyTaxMonthly: Number(updatedMortgage?.propertyTaxMonthly ?? state.mortgages[index].propertyTaxMonthly),
            insuranceMonthly: Number(updatedMortgage?.insuranceMonthly ?? state.mortgages[index].insuranceMonthly),
            exclude: Boolean(updatedMortgage?.exclude ?? state.mortgages[index].exclude),
        };
    }
};

const removeMortgage = (id) => {
    const index = state.mortgages.findIndex((m) => m.id === id);
    if (index !== -1) {
        state.mortgages.splice(index, 1);
    }
};

const getMortgageById = (id) => state.mortgages.find((m) => m.id === id);

export default {
    state,
    addMortgage,
    updateMortgage,
    removeMortgage,
    getMortgageById,
};
