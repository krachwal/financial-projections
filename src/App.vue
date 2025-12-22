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
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  text-align: center;
  color: #2c3e50;
  margin-top: 60px;
}
</style>
