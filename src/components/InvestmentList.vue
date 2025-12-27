<template>
  <div class="investment-manager">
    <h2>Investment Plans</h2>
    <p class="helper">
      Track each investment account's balance alongside its recurring contributions and destination.
    </p>
    <p class="helper note">
      Historical S&amp;P 500 returns average roughly 7% annually after inflation—use that as a long-term benchmark when planning.
    </p>

    <table v-if="investments.length">
      <thead>
        <tr>
          <th>Name</th>
          <th>Account Type</th>
          <th>Starting Balance</th>
          <th>Recurring Contribution</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="plan in investments" :key="plan.id">
          <td>
            <strong>{{ plan.name }}</strong>
            <div class="subtext" v-if="plan.recurringAmount > 0 && plan.startDate">
              Since {{ formatDate(plan.startDate) }}
            </div>
          </td>
          <td>{{ formatBucket(plan.bucket) }}</td>
          <td>{{ formatCurrency(plan.balance) }}</td>
          <td>
            <span v-if="plan.recurringAmount > 0">
              {{ formatCurrency(plan.recurringAmount) }} · {{ formatFrequency(plan.frequency) }}
            </span>
            <span v-else>—</span>
          </td>
          <td>
            <div class="button-row">
              <button class="secondary" @click="editInvestment(plan)">Edit</button>
              <button class="delete" @click="removeInvestment(plan.id)">Delete</button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
    <p v-else class="empty">Add your first investment account to begin projecting balances.</p>

    <button class="add-btn" @click="openForm">Add Investment Plan</button>
    <InvestmentForm v-if="showForm" :investment="editingInvestment" @save="saveInvestment" @close="closeForm" />
  </div>
</template>

<script>
import { computed, ref } from 'vue';
import InvestmentForm from './InvestmentForm.vue';
import investmentsStore from '../stores/investments.js';

export default {
  components: {
    InvestmentForm,
  },
  setup() {
    const showForm = ref(false);
    const editingInvestment = ref(null);
    const investments = computed(() => investmentsStore.state.investments);

    const openForm = () => {
      showForm.value = true;
    };

    const closeForm = () => {
      showForm.value = false;
      editingInvestment.value = null;
    };

    const saveInvestment = (plan) => {
      if (editingInvestment.value) {
        investmentsStore.updateInvestment(editingInvestment.value.id, plan);
      } else {
        investmentsStore.addInvestment(plan);
      }
      closeForm();
    };

    const editInvestment = (plan) => {
      editingInvestment.value = plan;
      showForm.value = true;
    };

    const removeInvestment = (id) => {
      investmentsStore.removeInvestment(id);
      if (editingInvestment.value && editingInvestment.value.id === id) {
        closeForm();
      }
    };

    const formatCurrency = (value) =>
      new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value || 0);

    const formatBucket = (bucket) => {
      if (bucket === 'roth') return 'Roth IRA';
      if (bucket === 'retirement') return '401(k) / Traditional';
      return 'Taxable / Brokerage';
    };

    const formatFrequency = (value) => {
      if (!value) return 'Monthly';
      const normalized = value.toLowerCase();
      if (normalized === 'bi-weekly' || normalized === 'biweekly') return 'Bi-Weekly';
      if (normalized === 'semi-monthly' || normalized === 'semimonthly') return 'Semi-Monthly';
      return normalized.charAt(0).toUpperCase() + normalized.slice(1);
    };

    const formatDate = (value) => {
      if (!value) return '';
      try {
        return new Date(value).toLocaleDateString();
      } catch {
        return value;
      }
    };

    return {
      investments,
      showForm,
      editingInvestment,
      openForm,
      closeForm,
      saveInvestment,
      editInvestment,
      removeInvestment,
      formatCurrency,
      formatBucket,
      formatFrequency,
      formatDate,
    };
  },
};
</script>

<style scoped>
.investment-manager {
  margin: 20px;
  text-align: left;
}

.helper {
  color: #6b7280;
  margin: 0 0 12px;
  font-size: 0.9rem;
}
.helper.note {
  font-size: 0.85rem;
}

table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 12px;
}

th,
td {
  border-bottom: 1px solid #e5e7eb;
  padding: 10px;
  text-align: left;
}

.subtext {
  font-size: 0.8rem;
  color: #6b7280;
}

.empty {
  color: #6b7280;
  margin: 16px 0;
}

.add-btn {
  background: #3b82f6;
}
</style>
