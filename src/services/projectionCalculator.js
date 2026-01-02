const DAYS_TO_PROJECT = 365 * 2;
const MS_IN_DAY = 24 * 60 * 60 * 1000;

const frequencyToDays = (frequency) => {
    switch ((frequency || '').toLowerCase()) {
        case 'daily':
            return 1;
        case 'weekly':
            return 7;
        case 'bi-weekly':
        case 'biweekly':
            return 14;
        case 'semi-monthly':
        case 'semimonthly':
            return 15;
        case 'monthly':
            return 30;
        case 'quarterly':
            return 91;
        case 'annual':
        case 'annually':
        case 'yearly':
            return 365;
        default:
            return 30;
    }
};

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const endOfMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0);

const nextSemiMonthlyDate = (currentDate) => {
    const date = startOfDay(currentDate);
    if (date.getDate() <= 15) {
        return startOfDay(endOfMonth(date));
    }
    return startOfDay(new Date(date.getFullYear(), date.getMonth() + 1, 15));
};

const parseDate = (value, fallback) => {
    if (!value && fallback) {
        return new Date(fallback);
    }
    if (!value) {
        return null;
    }
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? (fallback ? new Date(fallback) : null) : parsed;
};

const addRecurringAmounts = (schedule, { amount, firstDate, frequencyDays, startDate, endDate }) => {
    if (!amount || !frequencyDays) {
        return;
    }
    const freq = Math.max(1, frequencyDays);
    let current = firstDate ? startOfDay(firstDate) : new Date(startDate);
    if (current < startDate) {
        while (current < startDate) {
            current = new Date(current.getTime() + freq * MS_IN_DAY);
        }
    }
    while (current < endDate) {
        const dayIndex = Math.floor((current - startDate) / MS_IN_DAY);
        if (dayIndex >= schedule.length) {
            break;
        }
        if (dayIndex >= 0) {
            schedule[dayIndex] += amount;
        }
        current = new Date(current.getTime() + freq * MS_IN_DAY);
    }
};

const addSemiMonthlyAmounts = (schedule, { amount, firstDate, startDate, endDate }) => {
    if (!amount) {
        return;
    }
    let current = firstDate ? startOfDay(firstDate) : startOfDay(startDate);
    while (current < startDate) {
        current = nextSemiMonthlyDate(current);
    }
    while (current < endDate) {
        const dayIndex = Math.floor((current - startDate) / MS_IN_DAY);
        if (dayIndex >= schedule.length) {
            break;
        }
        if (dayIndex >= 0) {
            schedule[dayIndex] += amount;
        }
        current = nextSemiMonthlyDate(current);
    }
};

const buildIncomeSchedule = (paychecks, startDate, endDate, totalDays) => {
    const schedule = Array.from({ length: totalDays }, () => []);
    paychecks.forEach((paycheck) => {
        const amount = Number(paycheck?.amount || 0);
        if (!amount) {
            return;
        }
        const firstDate = parseDate(paycheck?.nextPayDate, startDate);
        const cadence = (paycheck?.cadence || '').toLowerCase();
        const pushEvent = (dayIndex) => {
            if (dayIndex >= 0 && dayIndex < totalDays) {
                schedule[dayIndex].push({
                    amount,
                    depositTargets: paycheck?.depositTargets || [],
                });
            }
        };
        if (cadence === 'semi-monthly' || cadence === 'semimonthly') {
            let current = firstDate ? startOfDay(firstDate) : startDate;
            if (current < startDate) {
                while (current < startDate) {
                    current = nextSemiMonthlyDate(current);
                }
            }
            while (current < endDate) {
                const dayIndex = Math.floor((current - startDate) / MS_IN_DAY);
                pushEvent(dayIndex);
                current = nextSemiMonthlyDate(current);
            }
        } else {
            const frequencyDays = frequencyToDays(cadence);
            let current = firstDate ? startOfDay(firstDate) : startDate;
            if (current < startDate) {
                while (current < startDate) {
                    current = new Date(current.getTime() + frequencyDays * MS_IN_DAY);
                }
            }
            while (current < endDate) {
                const dayIndex = Math.floor((current - startDate) / MS_IN_DAY);
                pushEvent(dayIndex);
                current = new Date(current.getTime() + frequencyDays * MS_IN_DAY);
            }
        }
    });
    return schedule;
};

const buildBillSchedule = (bills, startDate, endDate, totalDays) => {
    const schedule = Array.from({ length: totalDays }, () => 0);
    bills.forEach((bill) => {
        const amount = Number(bill?.amount || 0);
        if (!amount) {
            return;
        }
        const cadence = (bill?.frequency || '').toLowerCase();
        const firstDate = parseDate(bill?.dueDate, startDate);
        if (cadence === 'semi-monthly' || cadence === 'semimonthly') {
            addSemiMonthlyAmounts(schedule, { amount: -Math.abs(amount), firstDate, startDate, endDate });
            return;
        }
        const frequencyDays = frequencyToDays(cadence);
        addRecurringAmounts(schedule, { amount: -Math.abs(amount), firstDate, frequencyDays, startDate, endDate });
    });
    return schedule;
};

const buildScheduledInvestmentSchedule = (scheduledInvestments, startDate, endDate, totalDays) => {
    const schedule = Array.from({ length: totalDays }, () => []);
    scheduledInvestments.forEach((item) => {
        const amount = Number(item?.amount || 0);
        if (!amount) {
            return;
        }
        const bucket = item?.bucket || 'taxable';
        const cadence = (item?.frequency || '').toLowerCase();
        const firstDate = parseDate(item?.startDate, startDate);
        const tempSchedule = Array.from({ length: totalDays }, () => 0);
        if (cadence === 'semi-monthly' || cadence === 'semimonthly') {
            addSemiMonthlyAmounts(tempSchedule, { amount, firstDate, startDate, endDate });
        } else {
            const frequencyDays = frequencyToDays(cadence);
            addRecurringAmounts(tempSchedule, { amount, firstDate, frequencyDays, startDate, endDate });
        }
        tempSchedule.forEach((value, index) => {
            if (value) {
                schedule[index].push({ amount: value, bucket });
            }
        });
    });
    return schedule;
};

const buildExtraPaymentSchedule = (extraPayments, startDate, totalDays) => {
    const schedule = Array.from({ length: totalDays }, () => []);
    extraPayments.forEach((payment) => {
        const date = parseDate(payment?.date, startDate);
        if (!date) {
            return;
        }
        const dayIndex = Math.floor((startOfDay(date) - startDate) / MS_IN_DAY);
        if (dayIndex < 0 || dayIndex >= totalDays) {
            return;
        }
        schedule[dayIndex].push({
            type: (payment?.type || 'debt').toLowerCase(),
            amount: Math.max(0, Number(payment?.amount || 0)),
        });
    });
    return schedule;
};

const buildDonationSchedule = (donations, startDate, endDate, totalDays) => {
    const schedule = Array.from({ length: totalDays }, () => 0);
    donations.forEach((donation) => {
        const amount = Math.abs(Number(donation?.amount || 0));
        if (!amount) {
            return;
        }
        const firstDate = parseDate(donation?.nextDonationDate, startDate);
        const cadence = (donation?.cadence || '').toLowerCase();
        if (cadence === 'semi-monthly' || cadence === 'semimonthly') {
            addSemiMonthlyAmounts(schedule, { amount: -amount, firstDate, startDate, endDate });
        } else {
            const frequencyDays = frequencyToDays(cadence);
            addRecurringAmounts(schedule, { amount: -amount, firstDate, frequencyDays, startDate, endDate });
        }
    });
    return schedule;
};

const buildDebtPaymentSchedule = (creditCards, startDate, endDate, totalDays) => {
    const schedule = Array.from({ length: totalDays }, () => []);
    creditCards.forEach((card, index) => {
        const minPayment = Number(card?.minPayment || 0);
        if (!minPayment) {
            return;
        }
        const firstDate = parseDate(card?.nextPaymentDate, startDate) || new Date(startDate);
        const frequencyDays = 30;
        let current = startOfDay(firstDate);
        if (current < startDate) {
            while (current < startDate) {
                current = new Date(current.getTime() + frequencyDays * MS_IN_DAY);
            }
        }
        while (current < endDate) {
            const dayIndex = Math.floor((current - startDate) / MS_IN_DAY);
            if (dayIndex >= schedule.length) {
                break;
            }
            if (dayIndex >= 0) {
                schedule[dayIndex].push({ cardIndex: index, amount: minPayment });
            }
            current = new Date(current.getTime() + frequencyDays * MS_IN_DAY);
        }
    });
    return schedule;
};

const buildMortgagePaymentSchedule = (mortgages, startDate, endDate, totalDays) => {
    const schedule = Array.from({ length: totalDays }, () => []);
    mortgages.forEach((mortgage, index) => {
        const payment = Number(mortgage?.monthlyPayment || 0);
        const escrow = Number(mortgage?.propertyTaxMonthly || 0) + Number(mortgage?.insuranceMonthly || 0);
        if (!payment && !escrow) {
            return;
        }
        let current = parseDate(mortgage?.nextPaymentDate, startDate) || new Date(startDate);
        current = startOfDay(current);
        while (current < startDate) {
            // Use same day of month when possible, otherwise clamp to last day of following month
            const nextMonth = new Date(current.getFullYear(), current.getMonth() + 1, 1);
            const targetDay = Math.min(current.getDate(), endOfMonth(nextMonth).getDate());
            current = new Date(nextMonth.getFullYear(), nextMonth.getMonth(), targetDay);
        }
        while (current < endDate) {
            const dayIndex = Math.floor((current - startDate) / MS_IN_DAY);
            if (dayIndex >= schedule.length) {
                break;
            }
            if (dayIndex >= 0) {
                schedule[dayIndex].push({
                    mortgageIndex: index,
                    payment,
                    escrow,
                });
            }
            const nextMonth = new Date(current.getFullYear(), current.getMonth() + 1, 1);
            const targetDay = Math.min(current.getDate(), endOfMonth(nextMonth).getDate());
            current = new Date(nextMonth.getFullYear(), nextMonth.getMonth(), targetDay);
        }
    });
    return schedule;
};

const buildLoanPaymentSchedule = (loans, startDate, endDate, totalDays) => {
    const schedule = Array.from({ length: totalDays }, () => []);
    loans.forEach((loan, index) => {
        const payment = Number(loan?.monthlyPayment || 0);
        if (!payment) {
            return;
        }
        let current = parseDate(loan?.nextPaymentDate, startDate) || new Date(startDate);
        current = startOfDay(current);
        while (current < startDate) {
            current = new Date(current.getFullYear(), current.getMonth() + 1, current.getDate());
        }
        while (current < endDate) {
            const dayIndex = Math.floor((current - startDate) / MS_IN_DAY);
            if (dayIndex >= schedule.length) {
                break;
            }
            if (dayIndex >= 0) {
                schedule[dayIndex].push({
                    loanIndex: index,
                    payment,
                });
            }
            current = new Date(current.getFullYear(), current.getMonth() + 1, current.getDate());
        }
    });
    return schedule;
};

const sumAccounts = (accounts, predicate) =>
    accounts.reduce((sum, account) => (predicate(account) ? sum + Number(account?.balance || 0) : sum), 0);

const normalizeAllocation = (allocation) => {
    const defaults = { debt: 60, savings: 25, investments: 15 };
    if (!allocation) {
        return defaults;
    }
    const normalized = {
        debt: Number(allocation.debt ?? defaults.debt),
        savings: Number(allocation.savings ?? defaults.savings),
        investments: Number(allocation.investments ?? defaults.investments),
    };
    if (normalized.debt === 0 && normalized.savings === 0 && normalized.investments === 0) {
        return defaults;
    }
    return normalized;
};

const normalizeInvestmentBreakdown = (breakdown) => {
    const defaults = { taxable: 60, roth: 25, retirement: 15 };
    if (!breakdown) {
        return defaults;
    }
    const normalized = {
        taxable: Number(breakdown.taxable ?? defaults.taxable),
        roth: Number(breakdown.roth ?? defaults.roth),
        retirement: Number(breakdown.retirement ?? defaults.retirement),
    };
    if (normalized.taxable === 0 && normalized.roth === 0 && normalized.retirement === 0) {
        return defaults;
    }
    return normalized;
};

const formatLabel = (date) =>
    date
        .toLocaleDateString('en-US', {
            month: '2-digit',
            year: '2-digit',
        })
        .replace(',', '');

const calculateProjections = ({
    accounts = [],
    bills = [],
    paychecks = [],
    creditCards = [],
    extraPayments = [],
    scenario = null,
    investments = [],
    scheduledInvestments = [],
    mortgages = [],
    loans = [],
    donations = [],
    years = 2,
} = {}) => {
    const totalDays = Math.max(365, Math.round(Number(years || 0) * 365)) || DAYS_TO_PROJECT;
    const startDate = startOfDay(new Date());
    const endDate = new Date(startDate.getTime() + totalDays * MS_IN_DAY);

    const allocation = normalizeAllocation(scenario?.allocation);
    const cashBuffer = Number(scenario?.cashBuffer || 0);
    const savingsGoal = Math.max(0, Number(scenario?.savingsGoal || 0));
    const allocationWeight = allocation.debt + allocation.savings + allocation.investments || 1;

    const includeOptionalBills = scenario?.includeOptionalBills ?? true;
    const filteredBills = includeOptionalBills ? bills : bills.filter((bill) => !bill?.optional);
    const investmentBreakdown = normalizeInvestmentBreakdown(scenario?.investmentBreakdown);
    const normalizedAccounts = (accounts || []).map((account, index) => ({
        ...account,
        id: account.id || `account-${index}`,
    }));
    const normalizedInvestmentPlans = (investments || []).map((plan, index) => ({
        id: plan?.id || `investment-plan-${index}`,
        bucket: (plan?.bucket || 'taxable').toLowerCase(),
        balance: Number(plan?.balance || 0),
        growthRate: Number(plan?.growthRate ?? plan?.targetGrowthRate ?? scenario?.investmentGrowthRate ?? 0.07),
    }));
    const accountMap = new Map(normalizedAccounts.map((account) => [account.id, account]));
    const primaryAccount = normalizedAccounts.find((account) => account.primary) || normalizedAccounts[0] || null;
    const primaryAccountId = primaryAccount?.id || 'primary';

    const activeCreditCards = (creditCards || []).filter((card) => !card?.exclude);
    const activeMortgages = (mortgages || []).filter((mortgage) => !mortgage?.exclude);
    const activeLoans = (loans || []).filter((loan) => !loan?.exclude);

    const incomeSchedule = buildIncomeSchedule(paychecks, startDate, endDate, totalDays);
    const billSchedule = buildBillSchedule(filteredBills, startDate, endDate, totalDays);
    const scheduledInvestmentSchedule = buildScheduledInvestmentSchedule(
        scheduledInvestments,
        startDate,
        endDate,
        totalDays
    );
    const extraPaymentSchedule = buildExtraPaymentSchedule(extraPayments, startDate, totalDays);
    const donationSchedule = buildDonationSchedule(donations, startDate, endDate, totalDays);
    const debtPaymentSchedule = buildDebtPaymentSchedule(activeCreditCards, startDate, endDate, totalDays);
    const mortgagePaymentSchedule = buildMortgagePaymentSchedule(activeMortgages, startDate, endDate, totalDays);
    const loanPaymentSchedule = buildLoanPaymentSchedule(activeLoans, startDate, endDate, totalDays);

    const isInvestmentAccountType = (type) =>
        type === 'investment' || type === 'investment-taxable' || type === 'investment-roth' || type === 'investment-401k';

    let primaryBalance = Number(primaryAccount?.balance || 0);
    let savingsBalance = sumAccounts(normalizedAccounts, (account) => account?.type === 'savings');
    let taxableInvestmentBalance = sumAccounts(
        normalizedAccounts,
        (account) => account?.type === 'investment-taxable' || account?.type === 'investment'
    );
    let rothInvestmentBalance = sumAccounts(normalizedAccounts, (account) => account?.type === 'investment-roth');
    let retirementInvestmentBalance = sumAccounts(normalizedAccounts, (account) => account?.type === 'investment-401k');

    normalizedInvestmentPlans.forEach((plan) => {
        if (!plan.balance) {
            return;
        }
        if (plan.bucket === 'roth') {
            rothInvestmentBalance += plan.balance;
        } else if (plan.bucket === 'retirement') {
            retirementInvestmentBalance += plan.balance;
        } else {
            taxableInvestmentBalance += plan.balance;
        }
    });

    let investmentBalance = taxableInvestmentBalance + rothInvestmentBalance + retirementInvestmentBalance;

const createCreditCardState = (card, index = 0) => {
    const standardBalance = Math.max(0, Number(card?.standardBalance ?? card?.balance ?? 0));
    const standardApr = Math.max(0, Number(card?.standardApr ?? card?.apr ?? 0)) / 100 / 365;
    const promoBalances = (card?.promoBalances || []).map((promo, index) => ({
        id: promo?.id || `${card?.id}-promo-${index}`,
        type: 'promo',
        balance: Math.max(0, Number(promo?.amount || 0)),
        dailyRate: Math.max(0, Number(promo?.apr || 0)) / 100 / 365,
        expirationDate: promo?.expirationDate ? parseDate(promo.expirationDate) : null,
    }));
    const buckets = [
        {
            id: `${card?.id || `credit-card-${index}`}-standard`,
            type: 'standard',
            balance: standardBalance,
            dailyRate: standardApr,
        },
        ...promoBalances,
    ];
    const state = {
        id: card?.id || `credit-card-${index}`,
        name: card?.name || `Credit Card ${index + 1}`,
        type: 'creditCard',
        minPayment: Number(card?.minPayment || 0),
        nextPaymentDate: card?.nextPaymentDate || new Date().toISOString().split('T')[0],
        buckets,
    };
    return refreshCreditCardState(state);
};

const refreshCreditCardState = (cardState) => {
    cardState.balance = cardState.buckets.reduce((sum, bucket) => sum + Math.max(0, bucket.balance || 0), 0);
    cardState.dailyRate = cardState.buckets.reduce((max, bucket) => Math.max(max, bucket.dailyRate || 0), 0);
    return cardState;
};

const accrueInterestForCard = (cardState, currentDate) => {
    let standardBucket = cardState.buckets.find((bucket) => bucket.type === 'standard');
    if (!standardBucket) {
        standardBucket = { id: `${cardState.id}-standard`, type: 'standard', balance: 0, dailyRate: 0 };
        cardState.buckets.unshift(standardBucket);
    }
    cardState.buckets.forEach((bucket) => {
        if (bucket.type === 'promo' && bucket.expirationDate && currentDate >= bucket.expirationDate) {
            standardBucket.balance += bucket.balance;
            bucket.balance = 0;
            return;
        }
        if (bucket.balance > 0 && bucket.dailyRate) {
            bucket.balance += bucket.balance * bucket.dailyRate;
        }
    });
    cardState.buckets = cardState.buckets.filter((bucket) => bucket.type !== 'promo' || bucket.balance > 0);
    refreshCreditCardState(cardState);
};

const applyPaymentToCard = (cardState, amount, options = {}) => {
    if (!amount || cardState.balance <= 0) {
        return 0;
    }
    let remaining = amount;
    const buckets = cardState.buckets
        .filter((bucket) => bucket.balance > 0)
        .sort((a, b) => {
            if (options.targetBucketId) {
                if (a.id === options.targetBucketId) {
                    return -1;
                }
                if (b.id === options.targetBucketId) {
                    return 1;
                }
            }
            return (b.dailyRate || 0) - (a.dailyRate || 0);
        });
    buckets.forEach((bucket) => {
        if (remaining <= 0) {
            return;
        }
        const payment = Math.min(bucket.balance, remaining);
        bucket.balance -= payment;
        remaining -= payment;
    });
    refreshCreditCardState(cardState);
    return amount - remaining;
};

const creditCardStates = activeCreditCards.map((card, index) => createCreditCardState(card, index));
const mortgageDebtStates = activeMortgages.map((mortgage, index) => ({
    id: mortgage?.id || `mortgage-${index}`,
    name: mortgage?.name || `Mortgage ${index + 1}`,
    type: 'mortgage',
    balance: Math.max(0, Number(mortgage?.principalBalance || 0)),
    dailyRate: Math.max(0, Number(mortgage?.interestRate || 0)) / 100 / 365,
}));
const loanDebtStates = activeLoans.map((loan, index) => ({
    id: loan?.id || `loan-${index}`,
    name: loan?.name || `Loan ${index + 1}`,
    type: 'loan',
    balance: Math.max(0, Number(loan?.principalBalance || 0)),
    dailyRate: Math.max(0, Number(loan?.interestRate || 0)) / 100 / 365,
}));
const debtStates = [...creditCardStates, ...mortgageDebtStates, ...loanDebtStates];
const debtMeta = debtStates.map((debt, index) => ({
    id: debt.id || `debt-${index}`,
    name: debt.name || `Debt ${index + 1}`,
    type: debt.type || 'debt',
    dailyRate: Number(debt.dailyRate || 0),
}));
const debtPaymentLog = new Map();
const debtBalanceLog = new Map();
debtMeta.forEach((meta) => {
    debtPaymentLog.set(meta.id, Array(totalDays).fill(0));
    debtBalanceLog.set(meta.id, Array(totalDays).fill(0));
});
const recordDebtPayment = (debtId, amount, dayIndex) => {
    if (!amount || dayIndex < 0 || dayIndex >= totalDays) {
        return;
    }
    const log = debtPaymentLog.get(debtId);
    if (log) {
        log[dayIndex] += amount;
    }
};

const getPrioritizedDebt = (currentDate, mode = 'standard') => {
    if (mode === 'promo') {
        return creditCardStates
            .map((card) => {
                const promoBuckets = card.buckets
                    .filter((bucket) => bucket.type === 'promo' && bucket.balance > 0 && bucket.expirationDate)
                    .sort((a, b) => a.expirationDate - b.expirationDate);
                if (!promoBuckets.length) {
                    return null;
                }
                const soonest = promoBuckets[0];
                const daysToExpiration = Math.ceil((soonest.expirationDate - currentDate) / MS_IN_DAY);
                if (daysToExpiration > 31) {
                    return null;
                }
                return {
                    debt: card,
                    rate: soonest.dailyRate || 0,
                    targetBucketId: soonest.id,
                    daysToExpiration,
                };
            })
            .filter(Boolean)
            .sort((a, b) => {
                if (a.daysToExpiration !== b.daysToExpiration) {
                    return a.daysToExpiration - b.daysToExpiration;
                }
                if (a.rate !== b.rate) {
                    return (b.rate || 0) - (a.rate || 0);
                }
                return b.debt.balance - a.debt.balance;
            });
    }

    return debtStates
        .map((debt) => {
            if (debt.balance <= 0) {
                return null;
            }
            if (debt.type === 'creditCard') {
                const nonPromo = debt.buckets
                    .filter((bucket) => bucket.type !== 'promo' && bucket.balance > 0)
                    .sort((a, b) => (b.dailyRate || 0) - (a.dailyRate || 0));
                if (!nonPromo.length) {
                    return null;
                }
                return {
                    debt,
                    rate: nonPromo[0].dailyRate || debt.dailyRate || 0,
                };
            }
            return {
                debt,
                rate: debt.dailyRate || 0,
            };
        })
        .filter(Boolean)
        .sort((a, b) => {
            if (a.rate !== b.rate) {
                return (b.rate || 0) - (a.rate || 0);
            }
            return b.debt.balance - a.debt.balance;
        });
};

const applyDebtPayment = (amount, dayIndex, currentDate, mode = 'standard') => {
    if (!amount) {
        return 0;
    }
    let remaining = amount;
    let paid = 0;
    const prioritizedDebt = getPrioritizedDebt(currentDate, mode);
    prioritizedDebt.forEach(({ debt, targetBucketId }) => {
        if (remaining <= 0 || debt.balance <= 0) {
            return;
        }
        if (debt.type === 'creditCard') {
            const toPay = Math.min(remaining, debt.balance);
            const applied = applyPaymentToCard(debt, toPay, targetBucketId ? { targetBucketId } : {});
            remaining -= applied;
            paid += applied;
            recordDebtPayment(debt.id, applied, dayIndex);
        } else {
            const payment = Math.min(remaining, debt.balance);
            debt.balance -= payment;
            remaining -= payment;
            paid += payment;
            recordDebtPayment(debt.id, payment, dayIndex);
        }
    });
    return paid;
};

    const getTotalDebt = () => debtStates.reduce((sum, card) => sum + Math.max(0, card.balance), 0);

    const labels = [];
    const cashBalances = [];
    const debtBalances = [];
    const savingsBalances = [];
    const investmentBalances = [];
    const taxableInvestmentBalances = [];
    const rothInvestmentBalances = [];
    const retirementInvestmentBalances = [];
    const freeCashSeries = [];
    const debtAllocatedSeries = [];
    const savingsAllocatedSeries = [];
    const investmentAllocatedSeries = [];
    const cumulativeInvestmentValueSeries = Array(totalDays).fill(0);

    let cumulativeDebtPaid = 0;
    let cumulativeSavingsAdded = 0;
    let cumulativeInvestmentsAdded = 0;
    const annualInvestmentGrowthRate = Number(scenario?.investmentGrowthRate ?? 0.07);
    const dailyInvestmentGrowthRate = annualInvestmentGrowthRate / 365;
    const forecastPlans = normalizedInvestmentPlans.map((plan) => ({
        bucket: plan.bucket,
        growthRateDaily: (Number(plan.growthRate ?? annualInvestmentGrowthRate) || annualInvestmentGrowthRate) / 365,
        forecastBalance: Number(plan.balance || 0),
    }));

    const mapBucketType = (type) => {
        if (type === 'investment-roth' || type === 'roth') return 'roth';
        if (type === 'investment-401k' || type === 'retirement') return 'retirement';
        return 'taxable';
    };

    const ensureForecastBucket = (bucket) => {
        const hasBucket = forecastPlans.some((plan) => plan.bucket === bucket);
        if (!hasBucket) {
            forecastPlans.push({
                bucket,
                growthRateDaily: dailyInvestmentGrowthRate,
                forecastBalance: 0,
            });
        }
    };

    const addForecastContribution = (bucket, amount) => {
        if (!amount) return;
        ensureForecastBucket(bucket);
        const plans = forecastPlans.filter((plan) => plan.bucket === bucket);
        const total = plans.reduce((sum, plan) => sum + plan.forecastBalance, 0);
        plans.forEach((plan) => {
            const share = total > 0 ? (plan.forecastBalance / total) * amount : amount / plans.length;
            plan.forecastBalance += share;
        });
    };

    const addToInvestmentBucket = (amount, type) => {
        if (!amount) return;
        const bucket = mapBucketType(type);
        if (bucket === 'roth') {
            rothInvestmentBalance += amount;
        } else if (bucket === 'retirement') {
            retirementInvestmentBalance += amount;
        } else {
            taxableInvestmentBalance += amount;
        }
        cumulativeInvestmentsAdded += amount;
        addForecastContribution(bucket, amount);
    };

    const handleIncomeDeposit = (amount, depositTargets = []) => {
        if (!amount) {
            return;
        }
        const validTargets = depositTargets
            .filter((target) => target.accountId && Number(target.percentage || 0) > 0 && accountMap.has(target.accountId))
            .map((target) => ({
                account: accountMap.get(target.accountId),
                percentage: Number(target.percentage || 0),
            }));

        if (!validTargets.length) {
            primaryBalance += amount;
            return;
        }

        const totalPercentage = validTargets.reduce((sum, target) => sum + target.percentage, 0) || 1;
        let allocated = 0;

        validTargets.forEach(({ account, percentage }) => {
            const share = amount * (percentage / totalPercentage);
            if (!share) {
                return;
            }
            allocated += share;
            if (account.type === 'savings') {
                savingsBalance += share;
                cumulativeSavingsAdded += share;
            } else if (isInvestmentAccountType(account.type)) {
                addToInvestmentBucket(share, account.type);
            } else if (account.id === primaryAccountId) {
                primaryBalance += share;
            } else {
                primaryBalance += share;
            }
        });

        const remainder = amount - allocated;
        if (remainder > 0) {
            primaryBalance += remainder;
        }
    };

    for (let day = 0; day < totalDays; day += 1) {
        const currentDate = new Date(startDate.getTime() + day * MS_IN_DAY);
        labels.push(formatLabel(currentDate));

        const incomeEvents = incomeSchedule[day] || [];
        incomeEvents.forEach((event) => {
            handleIncomeDeposit(event.amount, event.depositTargets);
        });
        primaryBalance += billSchedule[day] || 0;
        primaryBalance += donationSchedule[day] || 0;

        const scheduledInvestmentEvents = scheduledInvestmentSchedule[day] || [];
        scheduledInvestmentEvents.forEach(({ amount, bucket }) => {
            if (!amount) {
                return;
            }
            primaryBalance -= amount;
            if (bucket === 'roth') {
                addToInvestmentBucket(amount, 'investment-roth');
            } else if (bucket === 'retirement') {
                addToInvestmentBucket(amount, 'investment-401k');
            } else {
                addToInvestmentBucket(amount, 'investment-taxable');
            }
        });

        const extraEvents = extraPaymentSchedule[day] || [];
        extraEvents.forEach((event) => {
            if (!event.amount) {
                return;
            }
            if (event.type === 'savings') {
                primaryBalance -= event.amount;
                savingsBalance += event.amount;
                cumulativeSavingsAdded += event.amount;
            } else {
                let paid = applyDebtPayment(event.amount, day, currentDate, 'promo');
                if (paid < event.amount) {
                    paid += applyDebtPayment(event.amount - paid, day, currentDate, 'standard');
                }
                if (paid > 0) {
                    primaryBalance -= paid;
                    cumulativeDebtPaid += paid;
                }
            }
        });

        debtStates.forEach((debt) => {
            if (debt.type === 'creditCard') {
                accrueInterestForCard(debt, currentDate);
                return;
            }
            if (debt.balance <= 0 || !debt.dailyRate) {
                return;
            }
            debt.balance += debt.balance * debt.dailyRate;
        });

        (debtPaymentSchedule[day] || []).forEach(({ cardIndex, amount }) => {
            const card = creditCardStates[cardIndex];
            if (!card || card.balance <= 0 || !amount) {
                return;
            }
            const payment = Math.min(amount, card.balance);
            if (!payment) {
                return;
            }
            const applied = applyPaymentToCard(card, payment);
            primaryBalance -= applied;
            cumulativeDebtPaid += applied;
            recordDebtPayment(card.id, applied, day);
        });

        (mortgagePaymentSchedule[day] || []).forEach(({ mortgageIndex, payment, escrow }) => {
            const debtIndex = activeCreditCards.length + mortgageIndex;
            const mortgageState = debtStates[debtIndex];
            const outstanding = mortgageState ? Math.max(0, mortgageState.balance) : 0;
            if (outstanding <= 0) {
                return;
            }
            const scheduled = Math.max(0, Number(payment || 0));
            const applied = Math.min(scheduled, outstanding);
            if (applied > 0) {
                mortgageState.balance -= applied;
                cumulativeDebtPaid += applied;
                primaryBalance -= applied;
                recordDebtPayment(mortgageState.id, applied, day);
            }
            if (escrow) {
                primaryBalance -= escrow;
            }
        });

        (loanPaymentSchedule[day] || []).forEach(({ loanIndex, payment }) => {
            const debtIndex = activeCreditCards.length + activeMortgages.length + loanIndex;
            const loanState = debtStates[debtIndex];
            const outstanding = loanState ? Math.max(0, loanState.balance) : 0;
            if (outstanding <= 0) {
                return;
            }
            const scheduled = Math.max(0, Number(payment || 0));
            const applied = Math.min(scheduled, outstanding);
            if (loanState && applied > 0) {
                loanState.balance -= applied;
                cumulativeDebtPaid += applied;
                primaryBalance -= applied;
                recordDebtPayment(loanState.id, applied, day);
            }
        });

        let availableForAllocation = Math.max(primaryBalance - cashBuffer, 0);

        if (savingsGoal > 0 && savingsBalance < savingsGoal && availableForAllocation > 0) {
            const remainingGoal = Math.max(savingsGoal - savingsBalance, 0);
            const toSave = Math.min(availableForAllocation, remainingGoal);
            if (toSave > 0) {
                primaryBalance -= toSave;
                savingsBalance += toSave;
                cumulativeSavingsAdded += toSave;
                availableForAllocation -= toSave;
            }
        }

        if (availableForAllocation > 0 && allocationWeight > 0) {
            const debtTarget = (availableForAllocation * allocation.debt) / allocationWeight;
            const savingsTarget = (availableForAllocation * allocation.savings) / allocationWeight;
            const investmentTarget = availableForAllocation - debtTarget - savingsTarget;

            let paid = applyDebtPayment(debtTarget, day, currentDate, 'promo');
            if (paid < debtTarget) {
                paid += applyDebtPayment(debtTarget - paid, day, currentDate, 'standard');
            }
            if (paid > 0) {
                primaryBalance -= paid;
                cumulativeDebtPaid += paid;
            }

            if (savingsTarget > 0) {
                primaryBalance -= savingsTarget;
                savingsBalance += savingsTarget;
                cumulativeSavingsAdded += savingsTarget;
            }

            if (investmentTarget > 0) {
                const breakdownTotal =
                investmentBreakdown.taxable + investmentBreakdown.roth + investmentBreakdown.retirement || 1;
                const taxableShare = (investmentTarget * investmentBreakdown.taxable) / breakdownTotal;
                const rothShare = (investmentTarget * investmentBreakdown.roth) / breakdownTotal;
                const retirementShare = investmentTarget - taxableShare - rothShare;

                if (taxableShare > 0) {
                    primaryBalance -= taxableShare;
                    addToInvestmentBucket(taxableShare, 'investment-taxable');
                }
                if (rothShare > 0) {
                    primaryBalance -= rothShare;
                    addToInvestmentBucket(rothShare, 'investment-roth');
                }
                if (retirementShare > 0) {
                    primaryBalance -= retirementShare;
                    addToInvestmentBucket(retirementShare, 'investment-401k');
                }
            }
        }

        const totalDebt = getTotalDebt();
        const freeCash = Math.max(primaryBalance - cashBuffer, 0);
        investmentBalance = taxableInvestmentBalance + rothInvestmentBalance + retirementInvestmentBalance;

        debtStates.forEach((debt, idx) => {
            const meta = debtMeta[idx];
            const log = meta ? debtBalanceLog.get(meta.id) : null;
            if (log && day < log.length) {
                log[day] = Number(Math.max(0, debt.balance).toFixed(2));
            }
        });

        cashBalances.push(primaryBalance);
        debtBalances.push(totalDebt);
        savingsBalances.push(savingsBalance);
        investmentBalances.push(investmentBalance);
        taxableInvestmentBalances.push(taxableInvestmentBalance);
        rothInvestmentBalances.push(rothInvestmentBalance);
        retirementInvestmentBalances.push(retirementInvestmentBalance);
        freeCashSeries.push(freeCash);
        debtAllocatedSeries.push(cumulativeDebtPaid);
        savingsAllocatedSeries.push(cumulativeSavingsAdded);
        investmentAllocatedSeries.push(cumulativeInvestmentsAdded);
        forecastPlans.forEach((plan) => {
            plan.forecastBalance += plan.forecastBalance * plan.growthRateDaily;
        });
        const investmentForecastValue = forecastPlans.reduce((sum, plan) => sum + plan.forecastBalance, 0);
        cumulativeInvestmentValueSeries[day] = Number(investmentForecastValue.toFixed(2));
    }

    const monthlyBuckets = [];
    const startMonth = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
    let monthCursor =
        startDate.getTime() === startMonth.getTime()
            ? startMonth
            : new Date(startDate.getFullYear(), startDate.getMonth() + 1, 1);
    while (monthCursor < endDate) {
        const nextMonth = new Date(monthCursor.getFullYear(), monthCursor.getMonth() + 1, 1);
        const bucketStartIndex = Math.max(0, Math.round((monthCursor - startDate) / MS_IN_DAY));
        const bucketEndIndex = Math.min(
            totalDays,
            Math.max(bucketStartIndex + 1, Math.round((nextMonth - startDate) / MS_IN_DAY))
        );
        monthlyBuckets.push({
            label: formatLabel(monthCursor),
            start: bucketStartIndex,
            end: bucketEndIndex,
        });
        monthCursor = nextMonth;
    }

    const colorPalette = [
        '#b91c1c',
        '#dc2626',
        '#ef4444',
        '#f97316',
        '#ea580c',
        '#d97706',
        '#facc15',
        '#84cc16',
        '#22c55e',
        '#0d9488',
        '#14b8a6',
        '#2563eb',
        '#4c1d95',
        '#7c3aed',
        '#c026d3',
        '#e11d48',
    ];

    const monthlyLabels = monthlyBuckets.map((bucket) => bucket.label);
    const sortedDebtMeta = debtMeta
        .slice()
        .sort((a, b) => b.dailyRate - a.dailyRate || a.name.localeCompare(b.name));
    const creditCardMeta = sortedDebtMeta.filter((meta) => meta.type === 'creditCard');
    const loanMeta = sortedDebtMeta.filter((meta) => meta.type !== 'creditCard');

    const debtPaymentDatasets = sortedDebtMeta.map((meta, index) => {
        const log = debtPaymentLog.get(meta.id) || [];
        const data = monthlyBuckets.map((bucket) => {
            let sum = 0;
            for (let i = bucket.start; i < bucket.end && i < log.length; i += 1) {
                sum += log[i] || 0;
            }
            return Number(sum.toFixed(2));
        });
        return {
            id: meta.id,
            label: meta.name,
            type: meta.type,
            backgroundColor: colorPalette[index % colorPalette.length],
            data,
        };
    });
    const buildBalanceDatasets = (metaList, offset = 0) =>
        metaList.map((meta, idx) => {
        const log = debtBalanceLog.get(meta.id) || [];
        const data = monthlyBuckets.map((bucket) => {
            const lastIndex = Math.min(bucket.end, log.length) - 1;
            if (lastIndex < 0) return 0;
            return Number((log[lastIndex] || 0).toFixed(2));
        });
        return {
            id: meta.id,
            label: meta.name,
            type: meta.type,
            backgroundColor: colorPalette[(offset + idx + 3) % colorPalette.length],
            data,
        };
        });

    const debtBalanceDatasets = buildBalanceDatasets(sortedDebtMeta);
    const creditCardBalanceDatasets = buildBalanceDatasets(creditCardMeta);
    const loanBalanceDatasets = buildBalanceDatasets(loanMeta);

    return {
        labels,
        cashBalances,
        debtBalances,
        savingsBalances,
        investmentBalances,
        investmentBreakdownBalances: {
            taxable: taxableInvestmentBalances,
            roth: rothInvestmentBalances,
            retirement: retirementInvestmentBalances,
        },
        freeCash: freeCashSeries,
        allocations: {
            debt: debtAllocatedSeries,
            savings: savingsAllocatedSeries,
            investments: investmentAllocatedSeries,
        },
        investmentForecast: cumulativeInvestmentValueSeries,
        debtPaymentBreakdown: {
            labels: monthlyLabels,
            datasets: debtPaymentDatasets,
        },
        debtBalanceBreakdown: {
            labels: monthlyLabels,
            datasets: debtBalanceDatasets,
        },
        creditCardBalanceBreakdown: {
            labels: monthlyLabels,
            datasets: creditCardBalanceDatasets,
        },
        loanBalanceBreakdown: {
            labels: monthlyLabels,
            datasets: loanBalanceDatasets,
        },
    };
};

export { calculateProjections };
