<template>
  <div class="bill-form">
    <h2>{{ isEdit ? 'Edit Bill' : 'Add Bill' }}</h2>
    <form @submit.prevent="submitForm">
      <div>
        <label for="name">Bill Name:</label>
        <input type="text" v-model="draft.name" required />
      </div>
      <div>
        <label for="amount">Amount:</label>
        <input type="number" v-model.number="draft.amount" step="0.01" required />
      </div>
      <div>
        <label for="dueDate">Due Date:</label>
        <input type="date" v-model="draft.dueDate" required />
      </div>
      <div>
        <label for="frequency">Frequency:</label>
        <select v-model="draft.frequency" required>
          <option value="monthly">Monthly</option>
          <option value="weekly">Weekly</option>
          <option value="quarterly">Quarterly</option>
          <option value="annual">Annual</option>
        </select>
      </div>
      <div class="checkbox">
        <label>
          <input type="checkbox" v-model="draft.optional" />
          Optional / Nice-to-have Subscription
        </label>
      </div>
      <button type="submit">{{ isEdit ? 'Update Bill' : 'Add Bill' }}</button>
      <button type="button" @click="$emit('close')">Cancel</button>
    </form>
  </div>
</template>

<script>
export default {
  emits: ['save', 'close'],
  props: {
    bill: {
      type: Object,
      default: null,
    },
  },
  data() {
    return {
      draft: this.bill
        ? {
            name: this.bill.name || '',
            amount: Number(this.bill.amount || 0),
            dueDate: this.bill.dueDate || '',
            frequency: this.bill.frequency || 'monthly',
            optional: Boolean(this.bill.optional),
          }
        : { name: '', amount: 0, dueDate: '', frequency: 'monthly', optional: false },
    };
  },
  computed: {
    isEdit() {
      return Boolean(this.bill && this.bill.id);
    },
  },
  watch: {
    bill: {
      immediate: true,
      handler(next) {
        this.draft = next
          ? {
              name: next.name || '',
              amount: Number(next.amount || 0),
              dueDate: next.dueDate || '',
              frequency: next.frequency || 'monthly',
              optional: Boolean(next.optional),
            }
          : { name: '', amount: 0, dueDate: '', frequency: 'monthly', optional: false };
      },
    },
  },
  methods: {
    submitForm() {
      this.$emit('save', { ...this.draft });
    },
  },
};
</script>

<style scoped>
.bill-form {
  margin: 20px;
}
.bill-form h2 {
  margin-bottom: 10px;
}
.bill-form div {
  margin-bottom: 10px;
}
.bill-form label {
  display: block;
}
.bill-form input,
.bill-form select {
  width: 100%;
  padding: 8px;
  box-sizing: border-box;
}
.bill-form button {
  margin-right: 10px;
}
.checkbox {
  text-align: left;
}
.checkbox label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
}
</style>
