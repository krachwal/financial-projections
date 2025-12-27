<template>
  <div class="scenario-panel">
    <h2>Allocation Scenarios</h2>
    <form @submit.prevent="addScenarioHandler">
      <div class="two-column">
        <div>
          <label for="name">Scenario Name</label>
          <input type="text" v-model="scenarioForm.name" required />
        </div>
        <div>
          <label for="cashBuffer">Cash Buffer ($)</label>
          <input type="number" v-model.number="scenarioForm.cashBuffer" min="0" />
        </div>
        <div>
          <label for="savingsGoal">Savings Goal ($)</label>
          <input type="number" v-model.number="scenarioForm.savingsGoal" min="0" />
        </div>
      </div>
      <div class="allocation-row">
        <div>
          <label>Debt Priority (%)</label>
          <input type="number" v-model.number="scenarioForm.debtPriority" min="0" />
        </div>
        <div>
          <label>Savings Priority (%)</label>
          <input type="number" v-model.number="scenarioForm.savingsPriority" min="0" />
        </div>
        <div>
          <label>Investments Priority (%)</label>
          <input type="number" v-model.number="scenarioForm.investmentPriority" min="0" />
        </div>
      </div>
      <label class="checkbox">
        <input type="checkbox" v-model="scenarioForm.includeOptionalBills" />
        Include optional subscriptions/bills
      </label>
      <div class="allocation-row">
        <div>
          <label>Investment → Taxable (%)</label>
          <input type="number" v-model.number="scenarioForm.investmentTaxablePriority" min="0" />
        </div>
        <div>
          <label>Investment → Roth IRA (%)</label>
          <input type="number" v-model.number="scenarioForm.investmentRothPriority" min="0" />
        </div>
        <div>
          <label>Investment → 401(k)/Traditional (%)</label>
          <input type="number" v-model.number="scenarioForm.investmentRetirementPriority" min="0" />
        </div>
      </div>
      <p class="helper">
        Investment split is normalized automatically (current investment priority total: {{ investmentPriorityTotal }}).
      </p>
      <p class="helper">Priorities are converted to percentages automatically (current total: {{ totalPriority }}).</p>
      <button type="submit">Save Scenario</button>
    </form>

    <h3>Existing Scenarios</h3>
    <ul>
      <li v-for="scen in scenarios" :key="scen.id">
        <div>
          <strong>{{ scen.name }}&nbsp;</strong>
          <span>Buffer: {{ formatCurrency(scen.cashBuffer) }}</span><br/>
          <span v-if="scen.savingsGoal && scen.savingsGoal > 0">Savings Goal: {{ formatCurrency(scen.savingsGoal) }}</span>
          <br/>
          <span>
            Allocation: Debt {{ scen.allocation.debt }}% · Savings {{ scen.allocation.savings }}% · Investments
            {{ scen.allocation.investments }}%
          </span>
          <span>&nbsp;(Optional Bills {{ scen.includeOptionalBills ? 'Included' : 'Excluded' }})&nbsp;</span>
          <br/>
          <span>
            Investment Split: Taxable {{ scen.investmentBreakdown.taxable }}% · Roth {{ scen.investmentBreakdown.roth }}% ·
            401(k) {{ scen.investmentBreakdown.retirement }}%
          </span>
        </div>
        <div class="scenario-actions button-row">
          <button class="secondary" @click="activateScenario(scen.id)" :disabled="activeScenarioId === scen.id">
            {{ activeScenarioId === scen.id ? 'Active' : 'Activate' }}
          </button>
          <button class="secondary" @click="toggleOptionalBills(scen.id, !scen.includeOptionalBills)">
            {{ scen.includeOptionalBills ? 'Exclude Optional Bills' : 'Include Optional Bills' }}
          </button>
          <button class="delete" @click="removeScenario(scen.id)">Delete</button>
        </div>
      </li>
    </ul>
  </div>
</template>

<script>
import { computed, ref } from 'vue';
import scenariosStore from '../stores/scenarios.js';

export default {
  setup() {
    const scenarioForm = ref({
      name: 'New Scenario',
      cashBuffer: 1000,
      savingsGoal: 0,
      debtPriority: 60,
      savingsPriority: 25,
      investmentPriority: 15,
      includeOptionalBills: true,
      investmentTaxablePriority: 60,
      investmentRothPriority: 25,
      investmentRetirementPriority: 15,
    });

    const scenarios = computed(() => scenariosStore.state.scenarios);
    const activeScenarioId = computed(() => scenariosStore.state.activeScenarioId);

    const totalPriority = computed(
      () => scenarioForm.value.debtPriority + scenarioForm.value.savingsPriority + scenarioForm.value.investmentPriority
    );

    const investmentPriorityTotal = computed(
      () =>
        scenarioForm.value.investmentTaxablePriority +
        scenarioForm.value.investmentRothPriority +
        scenarioForm.value.investmentRetirementPriority
    );

    const addScenarioHandler = () => {
      const total = totalPriority.value || 1;
      const investTotal = investmentPriorityTotal.value || 1;
      scenariosStore.addScenario({
        name: scenarioForm.value.name,
        cashBuffer: scenarioForm.value.cashBuffer,
        savingsGoal: scenarioForm.value.savingsGoal,
        includeOptionalBills: scenarioForm.value.includeOptionalBills,
        allocation: {
          debt: Math.round((scenarioForm.value.debtPriority / total) * 100),
          savings: Math.round((scenarioForm.value.savingsPriority / total) * 100),
          investments: Math.round((scenarioForm.value.investmentPriority / total) * 100),
        },
        investmentBreakdown: {
          taxable: Math.round((scenarioForm.value.investmentTaxablePriority / investTotal) * 100),
          roth: Math.round((scenarioForm.value.investmentRothPriority / investTotal) * 100),
          retirement: Math.round((scenarioForm.value.investmentRetirementPriority / investTotal) * 100),
        },
      });
      scenarioForm.value = { ...scenarioForm.value, name: 'New Scenario' };
    };

    const removeScenario = (id) => {
      scenariosStore.removeScenario(id);
    };

    const activateScenario = (id) => {
      scenariosStore.setActiveScenario(id);
    };

    const toggleOptionalBills = (id, include) => {
      scenariosStore.updateScenario(id, { includeOptionalBills: include });
    };

    const formatCurrency = (value) =>
      new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value || 0);

    return {
      scenarioForm,
      scenarios,
      activeScenarioId,
      addScenarioHandler,
      removeScenario,
      activateScenario,
      toggleOptionalBills,
      totalPriority,
      investmentPriorityTotal,
      formatCurrency,
    };
  },
};
</script>

<style scoped>
.scenario-panel {
  margin: 20px;
  text-align: left;
}
.scenario-panel form {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 20px;
}
.two-column {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 10px;
}
.allocation-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 10px;
}
label {
  display: block;
  font-weight: bold;
  margin-bottom: 4px;
}
label.checkbox {
  font-weight: normal;
  display: flex;
  align-items: center;
  gap: 8px;
}
input {
  width: 100%;
  padding: 6px;
  box-sizing: border-box;
}
.helper {
  margin: 0;
  font-size: 0.85rem;
  color: #555;
}
ul {
  list-style-type: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
li {
  border: 1px solid #ddd;
  padding: 10px;
  border-radius: 6px;
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
}
.scenario-actions button {
  margin-right: 10px;
}
</style>
