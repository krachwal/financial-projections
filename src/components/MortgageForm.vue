<template>
  <div class="mortgage-form">
    <h2>{{ isEditing ? 'Edit Mortgage' : 'Add Mortgage' }}</h2>
    <form @submit.prevent="submitForm">
      <label>
        Loan Name
        <input type="text" v-model="draft.name" required />
      </label>
      <label>
        Principal Balance
        <input type="number" v-model.number="draft.principalBalance" min="0" step="0.01" required />
      </label>
      <label>
        Interest Rate (% APR)
        <input type="number" v-model.number="draft.interestRate" min="0" step="0.001" required />
      </label>
      <label>
        Monthly Principal &amp; Interest Payment
        <input type="number" v-model.number="draft.monthlyPayment" min="0" step="0.01" required />
      </label>
      <label>
        Monthly Property Tax Contribution
        <input type="number" v-model.number="draft.propertyTaxMonthly" min="0" step="0.01" />
      </label>
      <label>
        Monthly Mortgage Insurance
        <input type="number" v-model.number="draft.insuranceMonthly" min="0" step="0.01" />
      </label>
      <label>
        Next Payment Date
        <input type="date" v-model="draft.nextPaymentDate" required />
      </label>
      <label class="checkbox-row">
        <input type="checkbox" v-model="draft.exclude" />
        Exclude this mortgage from projections
      </label>
      <div class="actions">
        <button type="submit">{{ isEditing ? 'Save Changes' : 'Add Mortgage' }}</button>
        <button type="button" @click="$emit('close')">Cancel</button>
      </div>
    </form>
  </div>
</template>

<script>
export default {
  emits: ['save', 'close'],
  props: {
    mortgage: {
      type: Object,
      default: null,
    },
  },
  data() {
    return {
      draft: this.toDraft(this.mortgage),
    };
  },
  computed: {
    isEditing() {
      return Boolean(this.mortgage && this.mortgage.id);
    },
  },
  watch: {
    mortgage: {
      immediate: true,
      handler(next) {
        this.draft = this.toDraft(next);
      },
    },
  },
  methods: {
    toDraft(mortgage) {
      if (!mortgage) {
        return {
          name: '',
          principalBalance: 0,
          interestRate: 0,
          monthlyPayment: 0,
          propertyTaxMonthly: 0,
          insuranceMonthly: 0,
          nextPaymentDate: new Date().toISOString().split('T')[0],
          exclude: false,
        };
      }
      return {
        name: mortgage.name || '',
        principalBalance: Number(mortgage.principalBalance || 0),
        interestRate: Number(mortgage.interestRate || 0),
        monthlyPayment: Number(mortgage.monthlyPayment || 0),
        propertyTaxMonthly: Number(mortgage.propertyTaxMonthly || 0),
        insuranceMonthly: Number(mortgage.insuranceMonthly || 0),
        nextPaymentDate: mortgage.nextPaymentDate || new Date().toISOString().split('T')[0],
        exclude: Boolean(mortgage.exclude),
      };
    },
    submitForm() {
      this.$emit('save', { ...this.draft });
    },
  },
};
</script>

<style scoped>
.mortgage-form {
  max-width: 500px;
  margin: 0 auto;
}

form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

label {
  display: flex;
  flex-direction: column;
  font-weight: 600;
  color: #374151;
}

input {
  margin-top: 4px;
  padding: 6px 8px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
}

.actions {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}

.checkbox-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #374151;
}
</style>
