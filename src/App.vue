<template>
  <div id="app">
    <h1>Finance Tracker</h1>
    <AccountList />
    <BillList />
    <CreditCardList />
    <InvestmentList />
    <LoanList />
    <MortgageList />
    <PaycheckForm />
    <DonationManager />
    <ScenarioPanel />
    <ProjectionChart />
  </div>
</template>

<script>
import AccountList from './components/AccountList.vue';
import BillList from './components/BillList.vue';
import CreditCardList from './components/CreditCardList.vue';
import InvestmentList from './components/InvestmentList.vue';
import LoanList from './components/LoanList.vue';
import MortgageList from './components/MortgageList.vue';
import PaycheckForm from './components/PaycheckForm.vue';
import DonationManager from './components/DonationManager.vue';
import ScenarioPanel from './components/ScenarioPanel.vue';
import ProjectionChart from './components/ProjectionChart.vue';

export default {
  name: 'App',
  components: {
    AccountList,
    BillList,
    CreditCardList,
    InvestmentList,
    LoanList,
    MortgageList,
    PaycheckForm,
    DonationManager,
    ScenarioPanel,
    ProjectionChart
  }
};
</script>

<style>
:root {
  font-family: 'Inter', 'Segoe UI', Avenir, Helvetica, Arial, sans-serif;
  color: #1f2937;
  background: #f3f4f6;
}

#app {
  text-align: center;
  margin: 40px auto 80px;
  max-width: 1100px;
  padding: 0 12px 60px;
}

table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 16px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
  font-size: 0.95rem;
}

thead th {
  background: #f3f4f6;
  text-align: left;
  font-weight: 600;
  color: #374151;
  padding: 10px 12px;
  border-bottom: 1px solid #e5e7eb;
}

tbody td {
  padding: 10px 12px;
  border-bottom: 1px solid #f3f4f6;
  color: #1f2937;
}

tbody tr:nth-child(even) td {
  background: #fafafa;
}

label {
  display: flex;
  flex-direction: column;
  text-align: left;
  font-size: 0.9rem;
  font-weight: 600;
  color: #374151;
  gap: 4px;
}

input,
select,
textarea {
  font-size: 0.95rem;
  padding: 8px 10px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
  background: #fff;
}

input:focus,
select:focus,
textarea:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.15);
}

button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 14px;
  font-size: 0.9rem;
  font-weight: 600;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  color: #fff;
  max-height: 36px;
  background: #3b82f6;
  transition: background 0.15s ease, transform 0.1s ease;
}

button:hover:not(:disabled) {
  background: #2563eb;
}

button:disabled {
  cursor: not-allowed;
  opacity: 0.65;
}

button.secondary {
  background: #6b7280;
}

button.secondary:hover:not(:disabled) {
  background: #4b5563;
}

.button-row {
  display: inline-flex;
  gap: 6px;
}

button.delete,
button.danger {
  background: #dc2626;
}

button.delete:hover:not(:disabled),
button.danger:hover:not(:disabled) {
  background: #b91c1c;
}
</style>
