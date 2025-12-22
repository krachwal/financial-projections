<template>
  <div class="investment-form">
    <h2>{{ isEdit ? 'Edit Investment Plan' : 'Add Investment Plan' }}</h2>
    <form @submit.prevent="submitForm">
      <label>
        Account Name
        <input type="text" v-model="draft.name" required />
      </label>

      <label>
        Account Type
        <select v-model="draft.bucket" required>
          <option value="taxable">Taxable / Brokerage</option>
          <option value="roth">Roth IRA</option>
          <option value="retirement">401(k) / Traditional</option>
        </select>
      </label>

      <label>
        Starting Balance
        <input type="number" v-model.number="draft.balance" min="0" step="0.01" required />
      </label>

      <label>
        Recurring Contribution (optional)
        <input type="number" v-model.number="draft.recurringAmount" min="0" step="0.01" />
      </label>

      <div class="two-column">
        <label>
          Contribution Frequency
          <select v-model="draft.frequency">
            <option value="weekly">Weekly</option>
            <option value="bi-weekly">Bi-Weekly</option>
            <option value="semi-monthly">Semi-Monthly</option>
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly</option>
            <option value="annually">Annually</option>
          </select>
        </label>
        <label>
          First Contribution Date
          <input type="date" v-model="draft.startDate" />
        </label>
      </div>

      <div class="actions">
        <button type="submit">{{ isEdit ? 'Update Plan' : 'Add Plan' }}</button>
        <button type="button" class="secondary" @click="$emit('close')">Cancel</button>
      </div>
    </form>
  </div>
</template>

<script>
const defaultDraft = () => ({
  name: '',
  bucket: 'taxable',
  balance: 0,
  recurringAmount: 0,
  frequency: 'monthly',
  startDate: '',
});

export default {
  emits: ['save', 'close'],
  props: {
    investment: {
      type: Object,
      default: null,
    },
  },
  data() {
    return {
      draft: this.createDraft(this.investment),
    };
  },
  computed: {
    isEdit() {
      return Boolean(this.investment && this.investment.id);
    },
  },
  watch: {
    investment: {
      immediate: true,
      handler(next) {
        this.draft = this.createDraft(next);
      },
    },
  },
  methods: {
    createDraft(plan) {
      if (!plan) {
        return defaultDraft();
      }
      return {
        name: plan.name || '',
        bucket: plan.bucket || 'taxable',
        balance: Number(plan.balance || 0),
        recurringAmount: Number(plan.recurringAmount || 0),
        frequency: plan.frequency || 'monthly',
        startDate: plan.startDate || '',
      };
    },
    submitForm() {
      this.$emit('save', { ...this.draft });
    },
  },
};
</script>

<style scoped>
.investment-form {
  background: #fff;
  border: 1px solid #e5e7eb;
  padding: 16px;
  border-radius: 8px;
  max-width: 480px;
}

h2 {
  margin-top: 0;
  margin-bottom: 12px;
  text-align: left;
}

form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

label {
  display: flex;
  flex-direction: column;
  text-align: left;
  font-size: 0.9rem;
  font-weight: 600;
  color: #374151;
}

input,
select {
  margin-top: 4px;
  padding: 8px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  font-size: 0.95rem;
}

.two-column {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 12px;
}

.actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

button {
  padding: 8px 14px;
  border-radius: 4px;
  border: none;
  cursor: pointer;
  background: #2563eb;
  color: #fff;
}

button.secondary {
  background: #6b7280;
}
</style>
