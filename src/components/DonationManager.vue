<template>
  <div class="donation-manager">
    <h2>Recurring Charity Donations</h2>
    <form @submit.prevent="saveDonation">
      <div class="grid">
        <label>
          Charity
          <input type="text" v-model="form.charity" required />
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
            <option value="annual">Annual</option>
          </select>
        </label>
        <label>
          Next Donation Date
          <input type="date" v-model="form.nextDonationDate" required />
        </label>
      </div>
      <div class="actions">
        <button type="submit">{{ isEditing ? 'Update Donation' : 'Add Donation' }}</button>
        <button type="button" v-if="isEditing" @click="resetForm">Cancel</button>
      </div>
    </form>

    <div v-if="donations.length" class="donations-list">
      <table>
        <thead>
          <tr>
            <th>Charity</th>
            <th>Amount</th>
            <th>Cadence</th>
            <th>Next Date</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="donation in donations" :key="donation.id">
            <td>{{ donation.charity }}</td>
            <td>{{ formatCurrency(donation.amount) }}</td>
            <td>{{ donation.cadence }}</td>
            <td>{{ donation.nextDonationDate }}</td>
            <td>
              <button @click="editDonation(donation)">Edit</button>
              <button @click="removeDonation(donation.id)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else class="empty">Add your ongoing donations to include them in the cash plan.</p>
  </div>
</template>

<script>
import { computed, ref } from 'vue';
import donationsStore from '../stores/donations.js';

const defaultForm = () => ({
  charity: '',
  amount: 0,
  cadence: 'monthly',
  nextDonationDate: new Date().toISOString().split('T')[0],
});

export default {
  setup() {
    const form = ref(defaultForm());
    const editingId = ref(null);
    const donations = computed(() => donationsStore.state.donations);

    const resetForm = () => {
      form.value = defaultForm();
      editingId.value = null;
    };

    const saveDonation = () => {
      if (editingId.value) {
        donationsStore.updateDonation(editingId.value, { ...form.value });
      } else {
        donationsStore.addDonation({ ...form.value });
      }
      resetForm();
    };

    const editDonation = (donation) => {
      editingId.value = donation.id;
      form.value = {
        charity: donation.charity,
        amount: donation.amount,
        cadence: donation.cadence,
        nextDonationDate: donation.nextDonationDate,
      };
    };

    const removeDonation = (id) => {
      donationsStore.removeDonation(id);
      if (editingId.value === id) {
        resetForm();
      }
    };

    const formatCurrency = (value) =>
      new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value || 0);

    const isEditing = computed(() => editingId.value !== null);

    return {
      form,
      donations,
      saveDonation,
      editDonation,
      removeDonation,
      resetForm,
      formatCurrency,
      isEditing,
    };
  },
};
</script>

<style scoped>
.donation-manager {
  margin: 20px;
  text-align: left;
  border: 1px solid #e5e7eb;
  padding: 16px;
  border-radius: 8px;
  background: #fff;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 12px;
}

label {
  display: flex;
  flex-direction: column;
  font-weight: 600;
  color: #374151;
}

input,
select {
  margin-top: 4px;
  padding: 6px 8px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
}

.actions {
  display: flex;
  gap: 10px;
  margin: 12px 0;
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

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  border-bottom: 1px solid #e5e7eb;
  padding: 8px;
  text-align: left;
}

.empty {
  color: #6b7280;
}
</style>
