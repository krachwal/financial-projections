import { reactive, watch } from 'vue';
import storage from '../services/storage.js';

const createId = () =>
    globalThis.crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

const allData = storage.loadAllData();

const state = reactive({
    extraPayments: allData.extraPayments || [],
});

watch(
    () => state.extraPayments,
    () => {
        const currentData = storage.loadAllData();
        currentData.extraPayments = state.extraPayments;
        storage.saveAllData(currentData);
    },
    { deep: true }
);

const addExtraPayment = (payment) => {
    state.extraPayments.push({
        id: createId(),
        createdAt: new Date().toISOString(),
        amount: Number(payment?.amount ?? 0),
        date: payment?.date ?? '',
        type: payment?.type ?? 'debt',
    });
};

const removeExtraPayment = (id) => {
    const index = state.extraPayments.findIndex(p => p.id === id);
    if (index !== -1) {
        state.extraPayments.splice(index, 1);
    }
};

const getExtraPayments = () => state.extraPayments;
const getExtraPaymentById = (id) => state.extraPayments.find(p => p.id === id);

export default {
    state,
    addExtraPayment,
    removeExtraPayment,
    getExtraPayments,
    getExtraPaymentById,
};
