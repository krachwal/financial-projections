<template>
  <div class="mortgage-list">
    <h2>Mortgages</h2>
    <div v-if="mortgages.length">
      <ul>
        <li v-for="mortgage in mortgages" :key="mortgage.id">
          <div class="details">
            <strong>{{ mortgage.name }}</strong>
            <span>Balance: {{ formatCurrency(mortgage.principalBalance) }}</span>
            <span>Rate: {{ mortgage.interestRate }}%</span>
            <span>P&I: {{ formatCurrency(mortgage.monthlyPayment) }}</span>
            <span>Tax: {{ formatCurrency(mortgage.propertyTaxMonthly) }}</span>
            <span>Ins: {{ formatCurrency(mortgage.insuranceMonthly) }}</span>
            <span>Next Due: {{ mortgage.nextPaymentDate }}</span>
          </div>
          <div class="actions">
            <button @click="editMortgage(mortgage)">Edit</button>
            <button @click="removeMortgage(mortgage.id)">Remove</button>
          </div>
        </li>
      </ul>
    </div>
    <p v-else class="empty">No mortgages yet. Add one below.</p>

    <button @click="openForm()">Add Mortgage</button>

    <MortgageForm
      v-if="showForm"
      :mortgage="editingMortgage"
      @save="saveMortgage"
      @close="closeForm"
    />
  </div>
</template>

<script>
import { computed, ref } from 'vue';
import MortgageForm from './MortgageForm.vue';
import mortgagesStore from '../stores/mortgages.js';

export default {
  components: { MortgageForm },
  setup() {
    const showForm = ref(false);
    const editingMortgage = ref(null);
    const mortgages = computed(() => mortgagesStore.state.mortgages);

    const formatCurrency = (value) =>
      new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value || 0);

    const openForm = (mortgage = null) => {
      editingMortgage.value = mortgage;
      showForm.value = true;
    };

    const closeForm = () => {
      showForm.value = false;
      editingMortgage.value = null;
    };

    const saveMortgage = (mortgage) => {
      if (editingMortgage.value) {
        mortgagesStore.updateMortgage(editingMortgage.value.id, mortgage);
      } else {
        mortgagesStore.addMortgage(mortgage);
      }
      closeForm();
    };

    const editMortgage = (mortgage) => openForm(mortgage);

    const removeMortgage = (id) => mortgagesStore.removeMortgage(id);

    return {
      mortgages,
      showForm,
      editingMortgage,
      formatCurrency,
      openForm,
      closeForm,
      saveMortgage,
      editMortgage,
      removeMortgage,
    };
  },
};
</script>

<style scoped>
.mortgage-list {
  margin: 20px;
  text-align: left;
}

ul {
  list-style: none;
  padding: 0;
  margin: 0 0 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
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
  display: inline-block;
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
}
</style>
