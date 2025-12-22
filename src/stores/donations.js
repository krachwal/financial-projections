import { reactive, watch } from 'vue';
import storage from '../services/storage.js';

const createId = () =>
    globalThis.crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

const allData = storage.loadAllData();

const state = reactive({
    donations: allData.donations || [],
});

watch(
    () => state.donations,
    () => {
        const currentData = storage.loadAllData();
        currentData.donations = state.donations;
        storage.saveAllData(currentData);
    },
    { deep: true }
);

const addDonation = (donation) => {
    state.donations.push({
        id: createId(),
        createdAt: new Date().toISOString(),
        charity: donation?.charity || 'Charity',
        amount: Number(donation?.amount ?? 0),
        cadence: donation?.cadence || 'monthly',
        nextDonationDate: donation?.nextDonationDate || new Date().toISOString().split('T')[0],
    });
};

const updateDonation = (id, updatedDonation) => {
    const index = state.donations.findIndex((d) => d.id === id);
    if (index !== -1) {
        state.donations[index] = {
            ...state.donations[index],
            ...updatedDonation,
            amount: Number(updatedDonation?.amount ?? state.donations[index].amount),
        };
    }
};

const removeDonation = (id) => {
    const index = state.donations.findIndex((d) => d.id === id);
    if (index !== -1) {
        state.donations.splice(index, 1);
    }
};

export default {
    state,
    addDonation,
    updateDonation,
    removeDonation,
};
