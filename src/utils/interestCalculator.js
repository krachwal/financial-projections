function calculateInterest(principal, rate, time) {
    return principal * (rate / 100) * time;
}

function calculateCompoundInterest(principal, rate, time, compoundingFrequency) {
    const amount = principal * Math.pow((1 + (rate / (100 * compoundingFrequency))), (compoundingFrequency * time));
    return amount - principal;
}

export { calculateInterest, calculateCompoundInterest };