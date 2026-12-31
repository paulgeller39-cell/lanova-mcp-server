# Probability — earned, not invented

Site truth today: Analyzer calibrating, 0 proved predictions, probabilities
withheld. This section keeps that rule.

Outcome: labelled at 1h/24h/7d — up after costs (fees+slippage) vs not, plus
dead/rug censored rules defined before labelling starts. Cohort keys: verdict
(PASS/VETOED/NO VERDICT), evidence completeness, liquidity band, age band.
Publish gate: n >= 400 labelled outcomes AND Wilson 95% interval width <= 0.25.
Display: point estimate + interval + n + horizon, e.g. "45% (40-50%, n=400)".
Track Brier score + calibration curve publicly; losses shown, not hidden.
Before the gate: "Calibrating - probability withheld" + real for/against
evidence. A score/heat number is never dressed up as a probability.

Tier 1 provisional range: n>=400 matured per lane x verdict x setup x version
cell, >=50 events + >=50 non-events, >=3 walk-forward folds (purge/embargo),
ECE <=0.05, Brier skill >0 vs base rate (clustered bootstrap CI excluding
no-skill), >=4 weeks mixed regimes, censored <=10%. Tier 2 per-coin:
n>=1,000, BSS >=+2% CI-lower>0, locked holdout. Three quantities kept separate:
P1 safety, P2 standardised trade outcome (user-edited target/stop voids it),
P3 checks-completed (never called confidence). Current blockers: outcome
labeler not yet running (0 labels), VETOED/NO VERDICT rows not frozen, so
reject base rates do not exist yet. Old-era labelled record is history only,
never blended into Scanner400 cohorts. Full report: workspace audit
ai-trading-2026-12-31/probability-calibration.md.
