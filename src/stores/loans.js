import { reactive, watch } from 'vue';
import storage from '../services/storage.js';

const createId = () =>
    globalThis.crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

const allData = storage.loadAllData();

const state = reactive({
    loans: allData.loans || [],
});

watch(
    () => state.loans,
    () => {
        const currentData = storage.loadAllData();
        currentData.loans = state.loans;
        storage.saveAllData(currentData);
    },
    { deep: true }
);

const addLoan = (loan) => {
    state.loans.push({
        id: createId(),
        createdAt: new Date().toISOString(),
        name: loan?.name || 'Loan',
        principalBalance: Number(loan?.principalBalance ?? 0),
        interestRate: Number(loan?.interestRate ?? 0),
        monthlyPayment: Number(loan?.monthlyPayment ?? 0),
        nextPaymentDate: loan?.nextPaymentDate || new Date().toISOString().split('T')[0],
        exclude: Boolean(loan?.exclude),
    });
};

const updateLoan = (id, updatedLoan) => {
    const index = state.loans.findIndex((loan) => loan.id === id);
    if (index !== -1) {
        state.loans[index] = {
            ...state.loans[index],
            ...updatedLoan,
            principalBalance: Number(updatedLoan?.principalBalance ?? state.loans[index].principalBalance),
            interestRate: Number(updatedLoan?.interestRate ?? state.loans[index].interestRate),
            monthlyPayment: Number(updatedLoan?.monthlyPayment ?? state.loans[index].monthlyPayment),
            exclude: Boolean(updatedLoan?.exclude ?? state.loans[index].exclude),
        };
    }
};

const removeLoan = (id) => {
    const index = state.loans.findIndex((loan) => loan.id === id);
    if (index !== -1) {
        state.loans.splice(index, 1);
    }
};

export default {
    state,
    addLoan,
    updateLoan,
    removeLoan,
};
