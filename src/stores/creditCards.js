import { reactive, watch } from 'vue';
import storage from '../services/storage.js';

const createId = () =>
    globalThis.crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

const allData = storage.loadAllData();

const state = reactive({
    creditCards: allData.creditCards || [],
});

watch(
    () => state.creditCards,
    () => {
        const currentData = storage.loadAllData();
        currentData.creditCards = state.creditCards;
        storage.saveAllData(currentData);
    },
    { deep: true }
);

const addCreditCard = (creditCard) => {
    state.creditCards.push({
        id: createId(),
        createdAt: new Date().toISOString(),
        name: creditCard?.name ?? '',
        standardBalance: Number(creditCard?.standardBalance ?? creditCard?.balance ?? 0),
        standardApr: Number(creditCard?.standardApr ?? creditCard?.apr ?? 0),
        minPayment: Number(creditCard?.minPayment ?? 0),
        nextPaymentDate: creditCard?.nextPaymentDate || new Date().toISOString().split('T')[0],
        exclude: Boolean(creditCard?.exclude),
        promoBalances: (creditCard?.promoBalances || []).map((promo) => ({
            id: createId(),
            amount: Number(promo?.amount ?? 0),
            apr: Number(promo?.apr ?? 0),
            expirationDate: promo?.expirationDate || '',
        })),
    });
};

const updateCreditCard = (id, updatedCard) => {
    const index = state.creditCards.findIndex(c => c.id === id);
    if (index !== -1) {
        state.creditCards[index] = {
            ...state.creditCards[index],
            ...updatedCard,
            standardBalance: Number(updatedCard?.standardBalance ?? state.creditCards[index].standardBalance ?? state.creditCards[index].balance ?? 0),
            standardApr: Number(updatedCard?.standardApr ?? state.creditCards[index].standardApr ?? state.creditCards[index].apr ?? 0),
            exclude: Boolean(updatedCard?.exclude ?? state.creditCards[index].exclude),
            promoBalances: (updatedCard?.promoBalances || state.creditCards[index].promoBalances || []).map((promo) => ({
                id: promo?.id || createId(),
                amount: Number(promo?.amount ?? 0),
                apr: Number(promo?.apr ?? 0),
                expirationDate: promo?.expirationDate || '',
            })),
        };
    }
};

const removeCreditCard = (id) => {
    const index = state.creditCards.findIndex(c => c.id === id);
    if (index !== -1) {
        state.creditCards.splice(index, 1);
    }
};

const getAllCreditCards = () => state.creditCards;
const getCreditCardById = (id) => state.creditCards.find(c => c.id === id);
const calculateTotalBalance = () => state.creditCards.reduce((total, card) => {
    const standard = Number(card.standardBalance ?? card.balance ?? 0);
    const promos = (card.promoBalances || []).reduce((sum, promo) => sum + Number(promo.amount || 0), 0);
    return total + standard + promos;
}, 0);

export default {
    state,
    addCreditCard,
    updateCreditCard,
    removeCreditCard,
    getAllCreditCards,
    getCreditCardById,
    calculateTotalBalance,
};
