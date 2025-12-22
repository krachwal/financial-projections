<template>
  <div>
    <h2>Credit Card Balance Form</h2>
    <form @submit.prevent="submitForm">
      <div v-for="(balance, index) in balances" :key="index">
        <label>Balance {{ index + 1 }}:</label>
        <input type="number" v-model.number="balance.amount" placeholder="Amount" required />
        <label>APR:</label>
        <input type="number" v-model.number="balance.apr" placeholder="APR (%)" required />
        <button type="button" @click="removeBalance(index)">Remove</button>
      </div>
      <button type="button" @click="addBalance">Add Another Balance</button>
      <button type="submit">Submit</button>
    </form>
  </div>
</template>

<script>
export default {
  data() {
    return {
      balances: [
        { amount: 0, apr: 0 }
      ]
    };
  },
  methods: {
    addBalance() {
      this.balances.push({ amount: 0, apr: 0 });
    },
    removeBalance(index) {
      this.balances.splice(index, 1);
    },
    submitForm() {
      // Handle form submission logic here
      console.log('Submitted Balances:', this.balances);
    }
  }
};
</script>

<style scoped>
h2 {
  margin-bottom: 1rem;
}
form {
  display: flex;
  flex-direction: column;
}
label {
  margin-top: 0.5rem;
}
input {
  margin-bottom: 0.5rem;
}
button {
  margin-top: 1rem;
}
</style>