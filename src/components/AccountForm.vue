<template>
  <div class="account-form">
    <h2>{{ isEditing ? 'Edit Account' : 'Add Account' }}</h2>
    <form @submit.prevent="submitForm">
      <div>
        <label for="accountName">Account Name:</label>
        <input type="text" v-model="draft.name" id="accountName" required />
      </div>
      <div>
        <label for="accountBalance">Balance:</label>
        <input type="number" v-model.number="draft.balance" id="accountBalance" step="0.01" required />
      </div>
      <div>
        <label for="accountType">Account Type:</label>
        <select v-model="draft.type" id="accountType" required>
          <option value="checking">Checking</option>
          <option value="savings">Savings</option>
          <option value="investment-taxable">Investment - Taxable / Brokerage</option>
          <option value="investment-roth">Investment - Roth IRA</option>
          <option value="investment-401k">Investment - 401(k) / Traditional</option>
          <option value="investment">Investment (legacy)</option>
          <option value="credit">Credit / Debt</option>
        </select>
      </div>
      <div class="primary-toggle">
        <label>
          <input type="checkbox" v-model="draft.primary" />
          Primary spending account
        </label>
      </div>
      <button type="submit">{{ isEditing ? 'Update Account' : 'Add Account' }}</button>
      <button type="button" @click="$emit('close')">Cancel</button>
    </form>
  </div>
</template>

<script>
export default {
  emits: ['save', 'close'],
  props: {
    account: {
      type: Object,
      default: null,
    },
  },
  data() {
    return {
      draft: this.account
        ? {
            name: this.account.name || '',
            balance: Number(this.account.balance || 0),
            type: this.account.type || 'checking',
            primary: Boolean(this.account.primary),
          }
        : { name: '', balance: 0, type: 'checking', primary: false },
    };
  },
  computed: {
    isEditing() {
      return Boolean(this.account && this.account.id);
    },
  },
  watch: {
    account: {
      immediate: true,
      handler(next) {
        this.draft = next
          ? {
              name: next.name || '',
              balance: Number(next.balance || 0),
              type: next.type || 'checking',
              primary: Boolean(next.primary),
            }
          : { name: '', balance: 0, type: 'checking', primary: false };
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
.account-form {
  max-width: 400px;
  margin: auto;
}
.account-form h2 {
  text-align: center;
}
.account-form form {
  display: flex;
  flex-direction: column;
}
.account-form label {
  margin: 5px 0;
}
.account-form input,
.account-form select {
  margin-bottom: 15px;
}
.account-form button {
  margin-top: 10px;
}
.primary-toggle {
  text-align: left;
  margin-bottom: 10px;
}
</style>
