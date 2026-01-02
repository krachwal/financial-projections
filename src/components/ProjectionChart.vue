<template>
  <div class="projection-wrapper">
    <div class="controls">
      <label>
        Horizon
        <select v-model.number="projectionHorizonYears">
          <option v-for="option in horizonOptions" :key="option" :value="option">
            {{ option }} year<span v-if="option !== 1">s</span>
          </option>
        </select>
      </label>
    </div>
    <section class="chart-section">
      <h2>Debt Burndown</h2>
      <canvas ref="debtOnlyCanvas"></canvas>
    </section>
    <section class="chart-section">
      <h2>Savings &amp; Investments Growth</h2>
      <canvas ref="balanceCanvas"></canvas>
    </section>
    <section class="chart-section">
      <h2>Investment Value Forecast</h2>
      <canvas ref="investmentForecastCanvas"></canvas>
    </section>
    <section class="chart-section">
      <h2>Monthly Debt Payments</h2>
      <canvas ref="debtCanvas"></canvas>
    </section>
    <section class="chart-section">
      <h2>Month-End Credit Card Balances</h2>
      <canvas ref="debtCcBalanceCanvas"></canvas>
    </section>
    <section class="chart-section">
      <h2>Month-End Loan &amp; Mortgage Balances</h2>
      <canvas ref="debtLoanBalanceCanvas"></canvas>
    </section>
    <section class="chart-section">
      <h2>Cumulative Allocations</h2>
      <canvas ref="allocationCanvas"></canvas>
    </section>
  </div>
</template>

<script>
import { ref, computed, watch, onBeforeUnmount } from 'vue';
import Chart from 'chart.js/auto';
import { calculateProjections } from '../services/projectionCalculator.js';
import accountsStore from '../stores/accounts.js';
import billsStore from '../stores/bills.js';
import creditCardsStore from '../stores/creditCards.js';
import investmentsStore from '../stores/investments.js';
import paychecksStore from '../stores/paychecks.js';
import extraPaymentsStore from '../stores/extraPayments.js';
import scenariosStore from '../stores/scenarios.js';
import mortgagesStore from '../stores/mortgages.js';
import loansStore from '../stores/loans.js';
import donationsStore from '../stores/donations.js';

export default {
  name: 'ProjectionChart',
  setup() {
    const balanceCanvas = ref(null);
    const debtOnlyCanvas = ref(null);
    const debtCanvas = ref(null);
    const debtCcBalanceCanvas = ref(null);
    const debtLoanBalanceCanvas = ref(null);
    const investmentForecastCanvas = ref(null);
    const allocationCanvas = ref(null);

    const balanceChart = ref(null);
    const debtOnlyChart = ref(null);
    const debtChart = ref(null);
    const debtCcBalanceChart = ref(null);
    const debtLoanBalanceChart = ref(null);
    const investmentForecastChart = ref(null);
    const allocationChart = ref(null);

    const activeScenario = computed(() => scenariosStore.getActiveScenario());
    const projectionHorizonYears = ref(2);

    const projectionInputs = computed(() => {
      const plans = investmentsStore.state.investments || [];
      const scheduledInvestments = plans
        .filter((plan) => Number(plan.recurringAmount || 0) > 0)
        .map((plan) => ({
          amount: Number(plan.recurringAmount || 0),
          frequency: plan.frequency,
          startDate: plan.startDate,
          bucket: plan.bucket || 'taxable',
        }));
      const investmentBalances = plans.map((plan) => ({
        id: plan.id,
        balance: Number(plan.balance || 0),
        bucket: plan.bucket || 'taxable',
        growthRate: Number(plan.targetGrowthRate || 0),
      }));

      return {
        accounts: accountsStore.state.accounts,
        bills: billsStore.state.bills,
        paychecks: paychecksStore.state.paychecks,
        creditCards: creditCardsStore.state.creditCards,
        extraPayments: extraPaymentsStore.state.extraPayments,
        scenario: activeScenario.value,
        investments: investmentBalances,
        scheduledInvestments,
        mortgages: mortgagesStore.state.mortgages,
        loans: loansStore.state.loans,
        donations: donationsStore.state.donations,
        years: projectionHorizonYears.value,
      };
    });

    const projectionData = computed(() => calculateProjections(projectionInputs.value));

    const destroyCharts = () => {
      [
        balanceChart,
        debtOnlyChart,
        debtChart,
        debtCcBalanceChart,
        debtLoanBalanceChart,
        investmentForecastChart,
        allocationChart,
      ].forEach((chartRef) => {
        if (chartRef.value) {
          chartRef.value.destroy();
          chartRef.value = null;
        }
      });
    };

    const baseOptions = (label) => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      plugins: {
        legend: {
          position: 'bottom',
        },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.dataset.label}: $${ctx.parsed.y.toFixed(2)}`,
          },
        },
      },
      scales: {
        x: {
          title: {
            display: false,
            text: '',
          },
          ticks: {
            maxTicksLimit: 12,
          },
        },
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: label,
          },
        },
      },
    });

    const stackedBarOptions = (label) => {
      const options = baseOptions(label);
      options.scales.x.stacked = true;
      options.scales.y.stacked = true;
      options.plugins.tooltip.callbacks.label = (ctx) => {
        const value = ctx.parsed?.y ?? 0;
        if (!value) {
          return null;
        }
        return `${ctx.dataset.label}: $${Number(value).toFixed(2)}`;
      };
      return options;
    };

    const renderCharts = (data) => {
      destroyCharts();
      if (
        !balanceCanvas.value ||
        !debtOnlyCanvas.value ||
        !investmentForecastCanvas.value ||
        !debtCanvas.value ||
        !debtCcBalanceCanvas.value ||
        !debtLoanBalanceCanvas.value ||
        !allocationCanvas.value
      ) {
        return;
      }

      const thinLine = {
        borderWidth: 1.5,
        borderCapStyle: 'round',
        borderJoinStyle: 'round',
        pointRadius: 0,
        pointBackgroundColor: 'transparent',
        pointHoverRadius: 0,
        tension: 0.2,
        fill: false,
      };

      debtOnlyChart.value = new Chart(debtOnlyCanvas.value.getContext('2d'), {
        type: 'line',
        data: {
          labels: data.labels,
          datasets: [
            {
              label: 'Total Debt',
              data: data.debtBalances,
              borderColor: '#dc2626',
              backgroundColor: 'rgba(220, 38, 38, 0.05)',
              ...thinLine,
            },
          ],
        },
        options: baseOptions('Debt ($)'),
      });

      balanceChart.value = new Chart(balanceCanvas.value.getContext('2d'), {
        type: 'line',
        data: {
          labels: data.labels,
          datasets: [
            {
              label: 'Savings Balance',
              data: data.savingsBalances,
              borderColor: '#16a34a',
              backgroundColor: '#16a34a',
              ...thinLine,
            },
            {
              label: 'Taxable Investments',
              data: data.investmentBreakdownBalances?.taxable || data.investmentBalances,
              borderColor: '#008080',
              backgroundColor: '#008080',
              ...thinLine,
            },
            {
              label: 'Roth IRA',
              data: data.investmentBreakdownBalances?.roth || data.investmentBalances,
              borderColor: '#c026d3',
              backgroundColor: '#c026d3',
              ...thinLine,
            },
            {
              label: '401(k) / Traditional',
              data: data.investmentBreakdownBalances?.retirement || data.investmentBalances,
              borderColor: '#7c3aed',
              backgroundColor: '#7c3aed',
              ...thinLine,
            },
          ],
        },
        options: baseOptions('Balance ($)'),
      });

      const breakdown = data.debtPaymentBreakdown || { labels: [], datasets: [] };
      debtChart.value = new Chart(debtCanvas.value.getContext('2d'), {
        type: 'bar',
        data: {
          labels: breakdown.labels,
          datasets: (breakdown.datasets || []).map((dataset) => ({
            label: dataset.label,
            data: dataset.data,
            backgroundColor: dataset.backgroundColor || '#0f172a',
            stack: 'debtStack',
            borderWidth: 0,
          })),
        },
        options: stackedBarOptions('Monthly Debt Payments ($)'),
      });

      const ccBalanceBreakdown = data.creditCardBalanceBreakdown || { labels: [], datasets: [] };
      debtCcBalanceChart.value = new Chart(debtCcBalanceCanvas.value.getContext('2d'), {
        type: 'bar',
        data: {
          labels: ccBalanceBreakdown.labels,
          datasets: (ccBalanceBreakdown.datasets || []).map((dataset) => ({
            label: dataset.label,
            data: dataset.data,
            backgroundColor: dataset.backgroundColor || '#475569',
            stack: 'debtBalanceStack',
            borderWidth: 0,
          })),
        },
        options: stackedBarOptions('Month-End Credit Card Balances ($)'),
      });

      const loanBalanceBreakdown = data.loanBalanceBreakdown || { labels: [], datasets: [] };
      debtLoanBalanceChart.value = new Chart(debtLoanBalanceCanvas.value.getContext('2d'), {
        type: 'bar',
        data: {
          labels: loanBalanceBreakdown.labels,
          datasets: (loanBalanceBreakdown.datasets || []).map((dataset) => ({
            label: dataset.label,
            data: dataset.data,
            backgroundColor: dataset.backgroundColor || '#475569',
            stack: 'loanBalanceStack',
            borderWidth: 0,
          })),
        },
        options: stackedBarOptions('Month-End Loan & Mortgage Balances ($)'),
      });

      investmentForecastChart.value = new Chart(investmentForecastCanvas.value.getContext('2d'), {
        type: 'line',
        data: {
          labels: data.labels,
          datasets: [
            {
              label: 'Projected Investment Value',
              data: data.investmentForecast || [],
              borderColor: '#0ea5e9',
              backgroundColor: 'rgba(14, 165, 233, 0.08)',
              ...thinLine,
            },
          ],
        },
        options: baseOptions('Projected Value ($)'),
      });

      allocationChart.value = new Chart(allocationCanvas.value.getContext('2d'), {
        type: 'line',
        data: {
          labels: data.labels,
          datasets: [
            {
              label: 'Total Debt Paid',
              data: data.allocations.debt,
              borderColor: '#b91c1c',
              backgroundColor: '#b91c1c',
              borderDash: [4, 4],
              ...thinLine,
            },
            {
              label: 'Total Saved',
              data: data.allocations.savings,
              borderColor: '#15803d',
              backgroundColor: '#15803d',
              borderDash: [4, 4],
              ...thinLine,
            },
            {
              label: 'Total Invested',
              data: data.allocations.investments,
              borderColor: '#7c3aed',
              backgroundColor: '#7c3aed',
              borderDash: [4, 4],
              ...thinLine,
            },
          ],
        },
        options: baseOptions('Cumulative ($)'),
      });
    };

    watch(
      projectionData,
      (data) => {
        if (data) {
          renderCharts(data);
        }
      },
      { immediate: true }
    );

    watch([debtOnlyCanvas, balanceCanvas, investmentForecastCanvas, debtCanvas, debtCcBalanceCanvas, debtLoanBalanceCanvas, allocationCanvas], () => {
      if (projectionData.value) {
        renderCharts(projectionData.value);
      }
    });

    onBeforeUnmount(() => {
      destroyCharts();
    });

    const horizonOptions = [1, 2, 3, 5, 7, 10, 15, 20];

    return {
      projectionHorizonYears,
      horizonOptions,
      balanceCanvas,
      debtOnlyCanvas,
      investmentForecastCanvas,
      debtCanvas,
      debtCcBalanceCanvas,
      debtLoanBalanceCanvas,
      allocationCanvas,
    };
  },
};
</script>

<style scoped>
.projection-wrapper {
  margin: 20px auto;
  max-width: 960px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.controls {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  align-items: center;
}

.controls label {
  font-size: 0.9rem;
  color: #111827;
  display: flex;
  align-items: center;
  gap: 8px;
}

.controls select {
  padding: 4px 6px;
  border-radius: 4px;
  border: 1px solid #d1d5db;
}

.chart-section {
  padding: 12px 12px 36px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
  height: 300px;
  display: flex;
  flex-direction: column;
}

.chart-section h2 {
  margin: 0 0 8px;
  font-size: 1.1rem;
  color: #111827;
  text-align: left;
}

canvas {
  width: 100%;
  flex: 1;
}
</style>
