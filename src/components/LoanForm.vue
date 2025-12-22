<template>
  <div class="loan-form">
    <h2>{{ isEditing ? 'Edit Loan' : 'Add Loan' }}</h2>
    <form @submit.prevent="submitForm">
      <label>
        Loan Name
        <input type="text" v-model="draft.name" required />
      </label>
      <label>
        Balance
        <input type="number" v-model.number="draft.principalBalance" min="0" step="0.01" required />
      </label>
      <label>
        Interest Rate (% APR)
        <input type="number" v-model.number="draft.interestRate" min="0" step="0.001" required />
      </label>
      <label>
        Monthly Payment
        <input type="number" v-model.number="draft.monthlyPayment" min="0" step="0.01" required />
      </label>
      <label>
        Next Payment Date
        <input type="date" v-model="draft.nextPaymentDate" required />
      </label>
      <div class="actions">
        <button type="submit">{{ isEditing ? 'Save Loan' : 'Add Loan' }}</button>
        <button type="button" @click="$emit('close')">Cancel</button>
      </div>
    </form>
  </div>
</template>

<script>
export default {
  emits: ['save', 'close'],
  props: {
    loan: {
      type: Object,
      default: null,
    },
  },
  data() {
    return {
      draft: this.toDraft(this.loan),
    };
  },
  computed: {
    isEditing() {
      return Boolean(this.loan && this.loan.id);
    },
  },
  watch: {
    loan: {
      immediate: true,
      handler(next) {
        this.draft = this.toDraft(next);
      },
    },
  },
  methods: {
    toDraft(loan) {
      if (!loan) {
        return {
          name: '',
          principalBalance: 0,
          interestRate: 0,
          monthlyPayment: 0,
          nextPaymentDate: new Date().toISOString().split('T')[0],
        };
      }
      return {
        name: loan.name || '',
        principalBalance: Number(loan.principalBalance || 0),
        interestRate: Number(loan.interestRate || 0),
        monthlyPayment: Number(loan.monthlyPayment || 0),
        nextPaymentDate: loan.nextPaymentDate || new Date().toISOString().split('T')[0],
      };
    },
    submitForm() {
      this.$emit('save', { ...this.draft });
    },
  },
};
</script>

<style scoped>
.loan-form {
  max-width: 480px;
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
  margin-top: 8px;
}

button {
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  background: #2563eb;
  color: #fff;
}

button[type='button'] {
  background: #6b7280;
}
</style>
