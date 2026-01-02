<template>
  <div>
    <h2>Credit Cards</h2>
    <ul>
      <li v-for="card in creditCards" :key="card.id">
        <div class="card-summary">
          <strong>{{ card.name }}</strong>
          <span>Standard Balance: {{ formatCurrency(card.standardBalance ?? card.balance) }} @ {{ card.standardApr ?? card.apr }}%</span>
          <span>Min: {{ formatCurrency(card.minPayment) }}</span>
          <span>Next Due: {{ card.nextPaymentDate || 'n/a' }}</span>
          <span v-if="card.exclude" class="excluded">Excluded from projections</span>
        </div>
        <ul class="promo-list" v-if="card.promoBalances && card.promoBalances.length">
          <li v-for="promo in card.promoBalances" :key="promo.id">
            Promo Balance: {{ formatCurrency(promo.amount) }} @ {{ promo.apr }}% until {{ promo.expirationDate || 'n/a' }}
          </li>
        </ul>
        <div class="button-row">
          <button class="secondary" @click="editCard(card)">Edit</button>
          <button class="delete" @click="deleteCard(card.id)">Delete</button>
        </div>
      </li>
    </ul>
    <button @click="showCardForm = true">Add Credit Card</button>
    <CreditCardForm
      v-if="showCardForm"
      :credit-card="editingCard"
      @close="closeForm"
      @save="saveCard"
    />
  </div>
</template>

<script>
import { computed, ref } from 'vue';
import CreditCardForm from './CreditCardForm.vue';
import creditCardsStore from '../stores/creditCards.js';

export default {
  components: {
    CreditCardForm,
  },
  setup() {
    const showCardForm = ref(false);
    const editingCard = ref(null);
    const creditCards = computed(() => creditCardsStore.state.creditCards);

    const formatCurrency = (value) => {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value || 0);
    };

    const saveCard = (card) => {
      if (editingCard.value) {
        creditCardsStore.updateCreditCard(editingCard.value.id, card);
      } else {
        creditCardsStore.addCreditCard(card);
      }
      closeForm();
    };

    const editCard = (card) => {
      editingCard.value = card;
      showCardForm.value = true;
    };

    const deleteCard = (id) => {
      creditCardsStore.removeCreditCard(id);
    };

    const closeForm = () => {
      showCardForm.value = false;
      editingCard.value = null;
    };

    return {
      creditCards,
      showCardForm,
      editingCard,
      formatCurrency,
      saveCard,
      editCard,
      deleteCard,
      closeForm,
    };
  },
};
</script>

<style scoped>
h2 {
  margin-bottom: 1rem;
}
ul {
  list-style-type: none;
  padding: 0;
}
li {
  margin: 0.5rem 0;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 12px;
  background: #fff;
}
.card-summary {
  display: flex;
  flex-direction: column;
  text-align: left;
}
.promo-list {
  margin: 6px 0 0 0;
  padding-left: 16px;
  text-align: left;
}
.promo-list li {
  margin: 2px 0;
  font-size: 0.9rem;
  color: #4b5563;
}
.excluded {
  color: #dc2626;
  font-weight: 600;
}
</style>
