<template>
  <div>
    <h2>Account Balances</h2>
    <ul>
      <li v-for="account in accounts" :key="account.id">
        {{ account.name }}: {{ formatCurrency(account.balance) }}
        <button @click="editAccount(account)">Edit</button>
        <button @click="removeAccount(account.id)">Delete</button>
      </li>
    </ul>
    <button @click="showAccountForm = true">Add Account</button>
    <AccountForm 
      v-if="showAccountForm" 
      :account="editingAccount"
      @close="closeForm"
      @save="saveAccount"
    />
  </div>
</template>

<script>
import { ref, computed } from 'vue';
import AccountForm from './AccountForm.vue';
import accountsStore from '../stores/accounts.js';

export default {
  components: {
    AccountForm,
  },
  setup() {
    const showAccountForm = ref(false);
    const editingAccount = ref(null);
    
    const accounts = computed(() => accountsStore.state.accounts);

    const formatCurrency = (value) => {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
      }).format(value || 0);
    };

    const saveAccount = (account) => {
      if (editingAccount.value) {
        accountsStore.updateAccount(editingAccount.value.id, account);
      } else {
        accountsStore.addAccount(account);
      }
      closeForm();
    };

    const editAccount = (account) => {
      editingAccount.value = account;
      showAccountForm.value = true;
    };

    const removeAccount = (id) => {
      accountsStore.removeAccount(id);
    };

    const closeForm = () => {
      showAccountForm.value = false;
      editingAccount.value = null;
    };

    return {
      accounts,
      showAccountForm,
      editingAccount,
      formatCurrency,
      saveAccount,
      editAccount,
      removeAccount,
      closeForm,
    };
  },
};
</script>

<style scoped>
h2 {
  margin-bottom: 10px;
}
ul {
  list-style-type: none;
  padding: 0;
}
li {
  margin: 5px 0;
}
button {
  margin-left: 10px;
}
</style>
