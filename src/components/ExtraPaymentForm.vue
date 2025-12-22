<template>
  <div class="extra-payment-form">
    <h2>Extra Payment</h2>
    <form @submit.prevent="submitPayment">
      <div>
        <label for="amount">Payment Amount:</label>
        <input type="number" v-model.number="amount" min="0" step="0.01" required />
      </div>
      <div>
        <label for="date">Payment Date:</label>
        <input type="date" v-model="date" required />
      </div>
      <div>
        <label for="type">Payment Type:</label>
        <select v-model="type" required>
          <option value="debt">Debt</option>
          <option value="savings">Savings</option>
        </select>
      </div>
      <button type="submit">Add Extra Payment</button>
    </form>
  </div>
</template>

<script>
import { ref } from 'vue';
import extraPaymentsStore from '../stores/extraPayments.js';

export default {
  setup() {
    const amount = ref(0);
    const date = ref('');
    const type = ref('debt');

    const submitPayment = () => {
      extraPaymentsStore.addExtraPayment({
        amount: amount.value,
        date: date.value,
        type: type.value,
      });
      amount.value = 0;
      date.value = '';
      type.value = 'debt';
    };

    return {
      amount,
      date,
      type,
      submitPayment,
    };
  },
};
</script>

<style scoped>
.extra-payment-form {
  margin: 20px;
}
.extra-payment-form h2 {
  margin-bottom: 10px;
}
.extra-payment-form form {
  display: flex;
  flex-direction: column;
}
.extra-payment-form div {
  margin-bottom: 10px;
}
</style>
