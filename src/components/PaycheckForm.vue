<template>
  <div class="paycheck-manager">
    <h2>Recurring Income</h2>

    <form @submit.prevent="savePaycheck">
      <div class="grid">
        <label>
          Source
          <input type="text" v-model="form.source" placeholder="Employer, side hustle..." required />
        </label>
        <label>
          Amount
          <input type="number" v-model.number="form.amount" min="0" step="0.01" required />
        </label>
        <label>
          Cadence
          <select v-model="form.cadence" required>
            <option value="weekly">Weekly</option>
            <option value="bi-weekly">Bi-Weekly</option>
            <option value="semi-monthly">Semi-Monthly</option>
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly</option>
          </select>
        </label>
        <label>
          Next Pay Date
          <input type="date" v-model="form.nextPayDate" required />
        </label>
      </div>

      <div class="deposit-section">
        <h3>Deposit Accounts</h3>
        <p class="helper">Split each paycheck across specific accounts. Percentages normalize automatically.</p>
        <div class="deposit-row" v-for="(target, index) in form.depositTargets" :key="target.id || index">
          <label>
            Account
            <select v-model="target.accountId">
              <option value="">Select account</option>
              <option v-for="account in accounts" :key="account.id" :value="account.id">
                {{ account.name }} ({{ formatAccountType(account.type) }})
              </option>
            </select>
          </label>
          <label>
            Percentage
            <input type="number" v-model.number="target.percentage" min="0" step="0.1" />
          </label>
          <button type="button" @click="removeDepositTarget(index)">Remove</button>
        </div>
        <button type="button" class="add-target" @click="addDepositTarget">Add Deposit Target</button>
      </div>

      <div class="actions">
        <button type="submit">{{ isEditing ? 'Update Income' : 'Add Income' }}</button>
        <button type="button" v-if="isEditing" @click="resetForm">Cancel</button>
      </div>
    </form>

    <div v-if="paychecks.length" class="income-list">
      <h3>Active Income Streams</h3>
      <table>
        <thead>
          <tr>
            <th>Source</th>
            <th>Amount</th>
            <th>Cadence</th>
            <th>Next Pay Date</th>
            <th>Deposits</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="income in paychecks" :key="income.id">
            <td>{{ income.source }}</td>
            <td>{{ formatCurrency(income.amount) }}</td>
            <td>{{ income.cadence }}</td>
            <td>{{ income.nextPayDate }}</td>
            <td>{{ formatDepositTargets(income.depositTargets) }}</td>
            <td>
              <button @click="editIncome(income)">Edit</button>
              <button @click="removeIncome(income.id)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else class="empty">Add your recurring income streams to power cash-flow projections.</p>
  </div>
</template>

<script>
import { computed, ref } from 'vue';
import paychecksStore from '../stores/paychecks.js';
import accountsStore from '../stores/accounts.js';

const defaultForm = () => ({
  source: '',
  amount: 0,
  cadence: 'monthly',
  nextPayDate: new Date().toISOString().split('T')[0],
  depositTargets: [],
});

export default {
  setup() {
    const form = ref(defaultForm());
    const editingId = ref(null);
    const paychecks = computed(() => paychecksStore.state.paychecks);
    const accounts = computed(() => accountsStore.state.accounts);

    const resetForm = () => {
      form.value = defaultForm();
      editingId.value = null;
    };

    const addDepositTarget = () => {
      form.value.depositTargets.push({
        id: `${Date.now()}-${Math.random()}`,
        accountId: '',
        percentage: 0,
      });
    };

    const removeDepositTarget = (index) => {
      form.value.depositTargets.splice(index, 1);
    };

    const formatAccountType = (type) => {
      if (type === 'savings') return 'Savings';
      if (type === 'checking') return 'Checking';
      if (type === 'investment-taxable' || type === 'investment') return 'Investment - Taxable';
      if (type === 'investment-roth') return 'Investment - Roth';
      if (type === 'investment-401k') return 'Investment - 401(k)';
      return type || 'Account';
    };

    const savePaycheck = () => {
      const depositTargets = form.value.depositTargets
        .filter((target) => target.accountId && Number(target.percentage || 0) > 0)
        .map((target) => ({
          accountId: target.accountId,
          percentage: Number(target.percentage || 0),
        }));

      const payload = { ...form.value, depositTargets };

      if (editingId.value) {
        paychecksStore.updatePaycheck(editingId.value, payload);
      } else {
        paychecksStore.addPaycheck(payload);
      }
      resetForm();
    };

    const editIncome = (income) => {
      editingId.value = income.id;
      form.value = {
        source: income.source,
        amount: income.amount,
        cadence: income.cadence,
        nextPayDate: income.nextPayDate,
        depositTargets: (income.depositTargets || []).map((target) => ({
          id: `${target.accountId}-${Math.random()}`,
          accountId: target.accountId,
          percentage: target.percentage,
        })),
      };
    };

    const removeIncome = (id) => {
      paychecksStore.removePaycheck(id);
      if (editingId.value === id) {
        resetForm();
      }
    };

    const formatCurrency = (value) =>
      new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value || 0);

    const formatDepositTargets = (targets = []) => {
      if (!targets.length) {
        return '100% → Primary account';
      }
      const normalized = targets
        .map((target) => {
          const account = accounts.value.find((acc) => acc.id === target.accountId);
          return account ? `${target.percentage}% → ${account.name}` : null;
        })
        .filter(Boolean);
      return normalized.length ? normalized.join(', ') : '100% → Primary account';
    };

    const isEditing = computed(() => editingId.value !== null);

    return {
      form,
      paychecks,
      savePaycheck,
      editIncome,
      removeIncome,
      resetForm,
      formatCurrency,
      formatDepositTargets,
      addDepositTarget,
      removeDepositTarget,
      formatAccountType,
      accounts,
      isEditing,
    };
  },
};
</script>

<style scoped>
.paycheck-manager {
  margin: 20px;
  text-align: left;
  border: 1px solid #e5e7eb;
  padding: 16px;
  border-radius: 8px;
  background: #fff;
}

h2 {
  margin-bottom: 12px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 12px;
  margin-bottom: 12px;
}

label {
  display: flex;
  flex-direction: column;
  font-size: 0.9rem;
  font-weight: 600;
  color: #374151;
}

input,
select {
  margin-top: 4px;
  padding: 6px 8px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  font-size: 0.95rem;
}

.actions {
  display: flex;
  gap: 10px;
  margin-bottom: 16px;
}

button {
  padding: 6px 12px;
  border-radius: 4px;
  border: none;
  cursor: pointer;
  background: #2563eb;
  color: white;
}

button[type='button'] {
  background: #6b7280;
}

.income-list table {
  width: 100%;
  border-collapse: collapse;
}

.income-list th,
.income-list td {
  border-bottom: 1px solid #e5e7eb;
  padding: 8px;
  text-align: left;
}

.income-list button {
  margin-right: 6px;
}

.empty {
  color: #6b7280;
}

.deposit-section {
  border: 1px solid #e5e7eb;
  padding: 12px;
  border-radius: 8px;
  background: #fff;
  margin-bottom: 16px;
}
.deposit-section h3 {
  margin: 0 0 4px;
}
.helper {
  margin: 0 0 8px;
  font-size: 0.85rem;
  color: #6b7280;
}
.deposit-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 10px;
  align-items: end;
  margin-bottom: 8px;
}
.deposit-row button {
  margin: 0;
  background: #dc2626;
}
.add-target {
  background: #059669;
  margin-top: 4px;
}
</style>
