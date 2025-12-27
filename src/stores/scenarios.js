import { reactive, watch } from 'vue';
import storage from '../services/storage.js';

const defaultScenario = () => ({
    id: crypto.randomUUID(),
    name: 'Base Plan',
    cashBuffer: 1000,
    savingsGoal: 0,
    allocation: {
        debt: 60,
        savings: 25,
        investments: 15,
    },
    includeOptionalBills: true,
    investmentBreakdown: {
        taxable: 60,
        roth: 25,
        retirement: 15,
    },
    createdAt: new Date().toISOString(),
});

const normalizeScenario = (scenario) => ({
    id: scenario.id || crypto.randomUUID(),
    name: scenario.name || 'Scenario',
    cashBuffer: Number(scenario.cashBuffer ?? 0),
    savingsGoal: Number(scenario.savingsGoal ?? 0),
    allocation: {
        debt: Number(scenario.allocation?.debt ?? scenario.debtPriority ?? 0),
        savings: Number(scenario.allocation?.savings ?? scenario.savingsPriority ?? 0),
        investments: Number(scenario.allocation?.investments ?? scenario.investmentPriority ?? 0),
    },
    includeOptionalBills: scenario.includeOptionalBills ?? true,
    investmentBreakdown: {
        taxable: Number(scenario.investmentBreakdown?.taxable ?? scenario.taxableInvestmentPriority ?? 0),
        roth: Number(scenario.investmentBreakdown?.roth ?? scenario.rothInvestmentPriority ?? 0),
        retirement: Number(scenario.investmentBreakdown?.retirement ?? scenario.retirementInvestmentPriority ?? 0),
    },
    createdAt: scenario.createdAt || new Date().toISOString(),
});

const allData = storage.loadAllData();

const storedScenarios = Array.isArray(allData.scenarios) ? allData.scenarios : [defaultScenario()];
const normalizedScenarios = storedScenarios.length
    ? storedScenarios.map((scenario) =>
          normalizeScenario({
              ...defaultScenario(),
              ...scenario,
          })
      )
    : [];

const state = reactive({
    scenarios: normalizedScenarios,
    activeScenarioId: allData.activeScenarioId || normalizedScenarios[0]?.id || null,
});

watch(
    () => [state.scenarios, state.activeScenarioId],
    () => {
        const currentData = storage.loadAllData();
        currentData.scenarios = state.scenarios;
        currentData.activeScenarioId = state.activeScenarioId;
        storage.saveAllData(currentData);
    },
    { deep: true }
);

const addScenario = (scenario) => {
    const normalized = normalizeScenario(scenario);
    state.scenarios.push(normalized);
    if (!state.activeScenarioId) {
        state.activeScenarioId = normalized.id;
    }
};

const updateScenario = (id, updatedScenario) => {
    const index = state.scenarios.findIndex((s) => s.id === id);
    if (index !== -1) {
        const merged = { ...state.scenarios[index], ...updatedScenario };
        state.scenarios[index] = normalizeScenario(merged);
    }
};

const removeScenario = (id) => {
    const index = state.scenarios.findIndex((s) => s.id === id);
    if (index !== -1) {
        state.scenarios.splice(index, 1);
        if (state.activeScenarioId === id) {
            state.activeScenarioId = state.scenarios[0]?.id || null;
        }
    }
};

const setActiveScenario = (id) => {
    if (state.scenarios.some((s) => s.id === id)) {
        state.activeScenarioId = id;
    }
};

const getScenarios = () => state.scenarios;
const getScenarioById = (id) => state.scenarios.find((s) => s.id === id);
const getActiveScenario = () => getScenarioById(state.activeScenarioId) || null;

export default {
    state,
    addScenario,
    updateScenario,
    removeScenario,
    setActiveScenario,
    getScenarios,
    getScenarioById,
    getActiveScenario,
};
