<template>
  <div class="credit-card-form">
    <h2>{{ isEdit ? 'Edit Credit Card' : 'Add Credit Card' }}</h2>
    <form @submit.prevent="submitForm">
      <div>
        <label for="name">Card Name:</label>
        <input type="text" v-model="draft.name" required />
      </div>
      <div>
        <label for="standardBalance">Standard Balance:</label>
        <input type="number" v-model.number="draft.standardBalance" min="0" step="0.01" required />
      </div>
      <div>
        <label for="standardApr">Standard APR (%):</label>
        <input type="number" v-model.number="draft.standardApr" min="0" step="0.001" required />
      </div>
      <div>
        <label for="minPayment">Minimum Payment:</label>
        <input type="number" v-model.number="draft.minPayment" min="0" step="0.01" required />
      </div>
      <div>
        <label for="nextPaymentDate">Next Payment Date:</label>
        <input type="date" v-model="draft.nextPaymentDate" required />
      </div>

      <label class="checkbox-row">
        <input type="checkbox" v-model="draft.exclude" />
        Exclude this card from projections
      </label>

      <div class="promo-section">
        <h3>Promotional Balances</h3>
        <p class="helper">Add separate balances for 0% or teaser APR offers. They roll into the standard APR after their expiration date.</p>
        <div
          v-for="(promo, index) in draft.promoBalances"
          :key="promo.id || index"
          class="promo-row"
        >
          <label>
            Amount
            <input type="number" v-model.number="promo.amount" min="0" step="0.01" />
          </label>
          <label>
            Promo APR (%)
            <input type="number" v-model.number="promo.apr" min="0" step="0.001" />
          </label>
          <label>
            Expiration Date
            <input type="date" v-model="promo.expirationDate" />
          </label>
          <button type="button" class="delete" @click="removePromo(index)">Delete</button>
        </div>
        <button class="add-promo" type="button" @click="addPromo">Add Promo Balance</button>
      </div>

      <div class="actions">
        <button type="submit">{{ isEdit ? 'Update' : 'Add' }}</button>
        <button type="button" class="secondary" @click="$emit('close')">Cancel</button>
      </div>
    </form>
  </div>
</template>

<script>
export default {
  emits: ['save', 'close'],
  props: {
    creditCard: {
      type: Object,
      default: null,
    },
  },
  data() {
    return {
      draft: this.getDraft(this.creditCard),
    };
  },
  computed: {
    isEdit() {
      return Boolean(this.creditCard && this.creditCard.id);
    },
  },
  watch: {
    creditCard: {
      immediate: true,
      handler(next) {
        this.draft = this.getDraft(next);
      },
    },
  },
  methods: {
    getDraft(card) {
      if (!card) {
        return {
          name: '',
          standardBalance: 0,
          standardApr: 0,
          minPayment: 0,
          nextPaymentDate: new Date().toISOString().split('T')[0],
          promoBalances: [],
          exclude: false,
        };
      }
      return {
        name: card.name || '',
        standardBalance: Number(card.standardBalance ?? card.balance ?? 0),
        standardApr: Number(card.standardApr ?? card.apr ?? 0),
        minPayment: Number(card.minPayment || 0),
        nextPaymentDate: card.nextPaymentDate || new Date().toISOString().split('T')[0],
        exclude: Boolean(card.exclude),
        promoBalances: (card.promoBalances || []).map((promo) => ({
          id: promo.id || `${Date.now()}-${Math.random()}`,
          amount: Number(promo.amount || 0),
          apr: Number(promo.apr || 0),
          expirationDate: promo.expirationDate || '',
        })),
      };
    },
    addPromo() {
      this.draft.promoBalances.push({
        id: `${Date.now()}-${Math.random()}`,
        amount: 0,
        apr: 0,
        expirationDate: '',
      });
    },
    removePromo(index) {
      this.draft.promoBalances.splice(index, 1);
    },
    submitForm() {
      const payload = {
        ...this.draft,
        promoBalances: this.draft.promoBalances.filter((promo) => promo.amount > 0),
      };
      this.$emit('save', payload);
      if (!this.isEdit) {
        this.draft = this.getDraft(null);
      }
    },
  },
};
</script>

<style scoped>
.credit-card-form {
  margin: 20px;
}
.credit-card-form h2 {
  margin-bottom: 10px;
}
.credit-card-form form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.credit-card-form label {
  display: flex;
  flex-direction: column;
  font-weight: 600;
  color: #374151;
}
.credit-card-form input {
  margin-top: 4px;
  margin-bottom: 10px;
  padding: 6px 8px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
}
.promo-section {
  border: 1px solid #e5e7eb;
  padding: 10px;
  border-radius: 6px;
  background: #f9fafb;
}
.promo-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 10px;
  align-items: end;
}
.promo-row button {
  margin: 0;
  height: fit-content;
}
.add-promo {
  align-self: flex-start;
}
.checkbox-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 6px 0;
  font-weight: 600;
  color: #374151;
}
.helper {
  margin: 0 0 8px;
  font-size: 0.85rem;
  color: #6b7280;
}
.actions {
  display: flex;
  gap: 10px;
}
</style>
