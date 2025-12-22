import { reactive, watch } from 'vue';
import storage from '../services/storage.js';

const createId = () =>
    globalThis.crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

const allData = storage.loadAllData();

const state = reactive({
    bills: allData.bills || [],
});

watch(
    () => state.bills,
    () => {
        const currentData = storage.loadAllData();
        currentData.bills = state.bills;
        storage.saveAllData(currentData);
    },
    { deep: true }
);

const addBill = (bill) => {
    state.bills.push({
        id: createId(),
        createdAt: new Date().toISOString(),
        name: bill?.name ?? '',
        amount: Number(bill?.amount ?? 0),
        dueDate: bill?.dueDate ?? '',
        frequency: bill?.frequency ?? 'monthly',
        optional: Boolean(bill?.optional),
    });
};

const updateBill = (id, updatedBill) => {
    const index = state.bills.findIndex(b => b.id === id);
    if (index !== -1) {
        state.bills[index] = {
            ...state.bills[index],
            ...updatedBill,
            amount: Number(updatedBill?.amount ?? state.bills[index].amount),
            optional: updatedBill?.optional ?? state.bills[index].optional,
        };
    }
};

const deleteBill = (id) => {
    const index = state.bills.findIndex(b => b.id === id);
    if (index !== -1) {
        state.bills.splice(index, 1);
    }
};

const getBills = () => state.bills;
const getBillById = (id) => state.bills.find(b => b.id === id);

export default {
    state,
    addBill,
    updateBill,
    deleteBill,
    getBills,
    getBillById,
};
