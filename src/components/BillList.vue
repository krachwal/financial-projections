<template>
  <div>
    <h2>Bills</h2>
    <ul>
      <li v-for="bill in bills" :key="bill.id">
        <span>
          {{ bill.name }} - {{ formatCurrency(bill.amount) }} ({{ bill.frequency }})
          <span v-if="bill.optional" class="optional-tag">Optional</span>
        </span>
        <div class="button-row">
          <button class="secondary" @click="editBill(bill)">Edit</button>
          <button class="delete" @click="removeBill(bill.id)">Delete</button>
        </div>
      </li>
    </ul>
    <button @click="showBillForm = true">Add Bill</button>
    <BillForm
      v-if="showBillForm"
      :bill="editingBill"
      @close="closeForm"
      @save="saveBill"
    />
  </div>
</template>

<script>
import { computed, ref } from 'vue';
import BillForm from './BillForm.vue';
import billsStore from '../stores/bills.js';

export default {
  components: {
    BillForm,
  },
  setup() {
    const showBillForm = ref(false);
    const editingBill = ref(null);
    const bills = computed(() => billsStore.state.bills);

    const formatCurrency = (value) => {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value || 0);
    };

    const saveBill = (bill) => {
      if (editingBill.value) {
        billsStore.updateBill(editingBill.value.id, bill);
      } else {
        billsStore.addBill(bill);
      }
      closeForm();
    };

    const editBill = (bill) => {
      editingBill.value = bill;
      showBillForm.value = true;
    };

    const removeBill = (id) => {
      billsStore.deleteBill(id);
    };

    const closeForm = () => {
      showBillForm.value = false;
      editingBill.value = null;
    };

    return {
      bills,
      showBillForm,
      editingBill,
      formatCurrency,
      saveBill,
      editBill,
      removeBill,
      closeForm,
    };
  },
};
</script>

<style scoped>
h2 {
  margin-bottom: 1rem;
}
ul {
  list-style-type: none;
  padding: 0;
}
li {
  margin: 0.5rem 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}
.optional-tag {
  margin-left: 8px;
  padding: 2px 6px;
  border-radius: 999px;
  background: #fde68a;
  color: #92400e;
  font-size: 0.8rem;
}
</style>
