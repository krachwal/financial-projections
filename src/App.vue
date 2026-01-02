<template>
  <div id="app">
    <h1>Finance Tracker</h1>

    <section class="collapsible">
      <div class="collapsible-header" @click="toggleSection('accounts')">
        <h2>Accounts</h2>
        <button class="secondary toggle-btn" type="button" :aria-label="collapsed.accounts ? 'Expand Accounts' : 'Collapse Accounts'">
          {{ collapsed.accounts ? '▸' : '▾' }}
        </button>
      </div>
      <div v-show="!collapsed.accounts" class="collapsible-body">
        <AccountList />
      </div>
    </section>

    <section class="collapsible">
      <div class="collapsible-header" @click="toggleSection('bills')">
        <h2>Bills</h2>
        <button class="secondary toggle-btn" type="button" :aria-label="collapsed.bills ? 'Expand Bills' : 'Collapse Bills'">
          {{ collapsed.bills ? '▸' : '▾' }}
        </button>
      </div>
      <div v-show="!collapsed.bills" class="collapsible-body">
        <BillList />
      </div>
    </section>

    <section class="collapsible">
      <div class="collapsible-header" @click="toggleSection('creditCards')">
        <h2>Credit Cards</h2>
        <button class="secondary toggle-btn" type="button" :aria-label="collapsed.creditCards ? 'Expand Credit Cards' : 'Collapse Credit Cards'">
          {{ collapsed.creditCards ? '▸' : '▾' }}
        </button>
      </div>
      <div v-show="!collapsed.creditCards" class="collapsible-body">
        <CreditCardList />
      </div>
    </section>

    <section class="collapsible">
      <div class="collapsible-header" @click="toggleSection('investments')">
        <h2>Investments</h2>
        <button class="secondary toggle-btn" type="button" :aria-label="collapsed.investments ? 'Expand Investments' : 'Collapse Investments'">
          {{ collapsed.investments ? '▸' : '▾' }}
        </button>
      </div>
      <div v-show="!collapsed.investments" class="collapsible-body">
        <InvestmentList />
      </div>
    </section>

    <section class="collapsible">
      <div class="collapsible-header" @click="toggleSection('loans')">
        <h2>Loans</h2>
        <button class="secondary toggle-btn" type="button" :aria-label="collapsed.loans ? 'Expand Loans' : 'Collapse Loans'">
          {{ collapsed.loans ? '▸' : '▾' }}
        </button>
      </div>
      <div v-show="!collapsed.loans" class="collapsible-body">
        <LoanList />
      </div>
    </section>

    <section class="collapsible">
      <div class="collapsible-header" @click="toggleSection('mortgages')">
        <h2>Mortgages</h2>
        <button class="secondary toggle-btn" type="button" :aria-label="collapsed.mortgages ? 'Expand Mortgages' : 'Collapse Mortgages'">
          {{ collapsed.mortgages ? '▸' : '▾' }}
        </button>
      </div>
      <div v-show="!collapsed.mortgages" class="collapsible-body">
        <MortgageList />
      </div>
    </section>

    <section class="collapsible">
      <div class="collapsible-header" @click="toggleSection('paychecks')">
        <h2>Paychecks</h2>
        <button class="secondary toggle-btn" type="button" :aria-label="collapsed.paychecks ? 'Expand Paychecks' : 'Collapse Paychecks'">
          {{ collapsed.paychecks ? '▸' : '▾' }}
        </button>
      </div>
      <div v-show="!collapsed.paychecks" class="collapsible-body">
        <PaycheckForm />
      </div>
    </section>

    <section class="collapsible">
      <div class="collapsible-header" @click="toggleSection('donations')">
        <h2>Donations</h2>
        <button class="secondary toggle-btn" type="button" :aria-label="collapsed.donations ? 'Expand Donations' : 'Collapse Donations'">
          {{ collapsed.donations ? '▸' : '▾' }}
        </button>
      </div>
      <div v-show="!collapsed.donations" class="collapsible-body">
        <DonationManager />
      </div>
    </section>

    <section class="collapsible">
      <div class="collapsible-header" @click="toggleSection('scenarios')">
        <h2>Scenarios</h2>
        <button class="secondary toggle-btn" type="button" :aria-label="collapsed.scenarios ? 'Expand Scenarios' : 'Collapse Scenarios'">
          {{ collapsed.scenarios ? '▸' : '▾' }}
        </button>
      </div>
      <div v-show="!collapsed.scenarios" class="collapsible-body">
        <ScenarioPanel />
      </div>
    </section>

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
  },
  data() {
    return {
      collapsed: {
        accounts: true,
        bills: true,
        creditCards: true,
        investments: true,
        loans: true,
        mortgages: true,
        paychecks: true,
        donations: true,
        scenarios: true
      }
    };
  },
  methods: {
    toggleSection(section) {
      this.collapsed[section] = !this.collapsed[section];
    }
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

.collapsible {
  margin-bottom: 18px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
}

.collapsible-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
  cursor: pointer;
}

.collapsible-header h2 {
  margin: 0;
  font-size: 1.05rem;
  color: #111827;
}

.collapsible-body {
  padding: 10px 12px 16px;
}

.toggle-btn {
  max-height: none;
  padding: 4px 8px;
  min-width: 32px;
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
