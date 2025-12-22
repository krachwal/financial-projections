<template>
  <div class="loan-list">
    <h2>Loans</h2>
    <ul>
      <li v-for="loan in loans" :key="loan.id">
        <div class="details">
          <strong>{{ loan.name }}</strong>
          <span>Balance: {{ formatCurrency(loan.principalBalance) }}</span>
          <span>Rate: {{ loan.interestRate }}%</span>
          <span>Payment: {{ formatCurrency(loan.monthlyPayment) }}</span>
          <span>Next Due: {{ loan.nextPaymentDate }}</span>
        </div>
        <div class="actions">
          <button @click="editLoan(loan)">Edit</button>
          <button @click="removeLoan(loan.id)">Delete</button>
        </div>
      </li>
    </ul>
    <p v-if="!loans.length" class="empty">No loans tracked yet.</p>

    <button @click="openLoanForm">Add Loan</button>
    <LoanForm
      v-if="showLoanForm"
      :loan="editingLoan"
      @close="closeForm"
      @save="saveLoan"
    />
  </div>
</template>

<script>
import { ref, computed } from 'vue';
import LoanForm from './LoanForm.vue';
import loansStore from '../stores/loans.js';

export default {
  components: {
    LoanForm,
  },
  setup() {
    const showLoanForm = ref(false);
    const editingLoan = ref(null);
    const loans = computed(() => loansStore.state.loans);

    const formatCurrency = (value) =>
      new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value || 0);

    const openLoanForm = () => {
      editingLoan.value = null;
      showLoanForm.value = true;
    };

    const closeForm = () => {
      showLoanForm.value = false;
      editingLoan.value = null;
    };

    const saveLoan = (loan) => {
      if (editingLoan.value) {
        loansStore.updateLoan(editingLoan.value.id, loan);
      } else {
        loansStore.addLoan(loan);
      }
      closeForm();
    };

    const editLoan = (loan) => {
      editingLoan.value = loan;
      showLoanForm.value = true;
    };

    const removeLoan = (id) => {
      loansStore.removeLoan(id);
      if (editingLoan.value && editingLoan.value.id === id) {
        closeForm();
      }
    };

    return {
      loans,
      showLoanForm,
      editingLoan,
      formatCurrency,
      openLoanForm,
      closeForm,
      saveLoan,
      editLoan,
      removeLoan,
    };
  },
};
</script>

<style scoped>
.loan-list {
  margin: 20px;
  text-align: left;
}

ul {
  list-style: none;
  padding: 0;
  margin: 0 0 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

li {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 12px;
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}

.details span {
  margin-right: 12px;
  color: #4b5563;
}

.actions button,
button {
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  background: #2563eb;
  color: white;
}

.actions button:last-child {
  background: #dc2626;
}

.empty {
  color: #6b7280;
  margin-bottom: 12px;
}
</style>
