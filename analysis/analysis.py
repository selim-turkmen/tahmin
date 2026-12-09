"""
OPIM 410 — Gambler's Fallacy replikasyonu: analiz
Xiang, Dorst & Gershman (2025), Deney 1b ile aynı ölçü ve testler.

Kullanım:
  1) Supabase → Table Editor → participants ve trials tablolarını "Export to CSV"
     ile indir, bu dosyanın yanına participants.csv ve trials.csv adıyla koy.
  2) pip install pandas scipy matplotlib
  3) python analysis.py            (ya da: python analysis.py --demo  → sahte veriyle dene)

Ölçü: her katılımcı için P(tekrar) = son rengin tekrarını tahmin ettiği turların oranı.
H0: P(tekrar) = 0.50    H1: P(tekrar) ≠ 0.50 (iki yönlü)
P(tekrar) < 0.50 → Gambler's Fallacy ile uyumlu davranış.

Gruplar (koddan): 1XX = istatistik dersi almamış, 3XX = almış.
Ana test tüm örneklemde yapılır; gruplar ayrıca test edilir ve birbiriyle
karşılaştırılır (Mann-Whitney U + Welch t-testi, keşifsel analiz).
"""
import sys
import math
import numpy as np
import pandas as pd
from scipy import stats

TEST_CODES = {"000"}   # deneme için kullanılan kodlar analize girmez
GROUPS = {"1": "İstatistik almamış (1XX)", "3": "İstatistik almış (3XX)"}


def load(demo=False):
    if demo:
        return simulate()
    p = pd.read_csv("participants.csv", dtype={"code": str})
    t = pd.read_csv("trials.csv", dtype={"code": str})
    return p, t


def simulate(n=150, seed=1):
    """Sahte veri: her katılımcının gerçek P(tekrar)'ı ~ N(0.42, 0.12)."""
    rng = np.random.default_rng(seed)
    rows, parts = [], []
    for i in range(n):
        code = f"{100 + i:03d}" if i < n // 2 else f"{300 + i - n // 2:03d}"
        bias = np.clip(rng.normal(0.40 if code[0] == "1" else 0.45, 0.12), 0, 1)
        parts.append({"code": code, "completed_at": "2026-12-10"})
        for k in range(18):
            seq = "".join(rng.choice(list("RB"), 8))
            last = seq[-1]
            L = len(seq) - len(seq.rstrip(last))
            rep = rng.random() < bias
            rows.append({"code": code, "trial": k + 1, "sequence": seq, "streak_len": L,
                         "last_color": "red" if last == "R" else "black", "repeat": rep})
    return pd.DataFrame(parts), pd.DataFrame(rows)


def terminal_streak(seq):
    last = seq[-1]
    return len(seq) - len(seq.rstrip(last))


def main():
    demo = "--demo" in sys.argv
    p, t = load(demo)

    # Yalnızca tamamlanmış oturumlar; test kodları hariç. Orijinalde kimse çıkarılmamıştı.
    done = p[p["completed_at"].notna() & ~p["code"].isin(TEST_CODES)]["code"]
    t = t[t["code"].isin(done)].copy()
    # Seri uzunluğunu diziden yeniden hesapla (istemciye güvenme)
    t["streak_len"] = t["sequence"].map(terminal_streak)
    t = t[t["repeat"].notna()]
    t["repeat"] = t["repeat"].astype(str).str.lower().isin(["true", "1", "t"]).astype(int)

    per = t.groupby("code")["repeat"].mean().rename("p_repeat")
    n = len(per)
    if n < 2:
        print("Analiz için en az 2 tamamlanmış katılımcı gerekli.")
        return

    print(f"{'(SAHTE VERİ) ' if demo else ''}{len(t)} tahmin")
    one_sample(per.values, f"TÜM ÖRNEKLEM (N = {n})", original=True)

    grp = per.index.str[0].map(GROUPS)
    for g in GROUPS.values():
        xg = per[grp == g].values
        if len(xg) >= 2:
            one_sample(xg, f"{g} (N = {len(xg)})")
        else:
            print(f"--- {g}: yeterli katılımcı yok ({len(xg)})\n")

    a = per[per.index.str[0] == "1"].values
    b = per[per.index.str[0] == "3"].values
    if len(a) >= 2 and len(b) >= 2:
        print("=== GRUP KARŞILAŞTIRMASI (keşifsel): 1XX vs 3XX ===")
        u = stats.mannwhitneyu(a, b, alternative="two-sided")
        rbc = 1 - 2 * u.statistic / (len(a) * len(b))      # rank-biserial korelasyon
        wt = stats.ttest_ind(a, b, equal_var=False)
        sp = math.sqrt(((len(a) - 1) * a.var(ddof=1) + (len(b) - 1) * b.var(ddof=1)) / (len(a) + len(b) - 2))
        print(f"  Ortalama P(tekrar): 1XX = {a.mean():.3f}, 3XX = {b.mean():.3f}, fark = {a.mean() - b.mean():+.3f}")
        print(f"  Mann-Whitney U = {u.statistic:.0f}, p {fmt_p(u.pvalue)}, rank-biserial r = {rbc:.2f}")
        print(f"  Welch t = {wt.statistic:.2f}, p {fmt_p(wt.pvalue)}, Cohen's d = {(a.mean() - b.mean()) / sp:.2f}")
        print()

    # Seri uzunluğuna göre (orijinal Şekil 5b)
    by = t.groupby("streak_len")["repeat"].agg(["count", "mean"]).rename(columns={"count": "n_tahmin", "mean": "p_tekrar"})
    print("Son serinin uzunluğuna göre P(tekrar):")
    print(by.round(3).to_string())

    per.to_csv("per_participant.csv", header=True)
    by.to_csv("by_streak_length.csv")
    try:
        import matplotlib
        matplotlib.use("Agg")
        import matplotlib.pyplot as plt
        fig, ax = plt.subplots(1, 2, figsize=(10, 4))
        bins = np.linspace(0, 1, 19)
        for dg, col in (("1", "#b3172c"), ("3", "#151515")):
            xs = per[per.index.str[0] == dg].values
            if len(xs):
                ax[0].hist(xs, bins=bins, color=col, alpha=.75, edgecolor="white", label=GROUPS[dg])
        ax[0].legend(fontsize=8)
        ax[0].axvline(0.5, color="k", ls="--", lw=1)
        ax[0].set(title="Katılımcı başına P(tekrar)", xlabel="P(tekrar)", ylabel="Katılımcı sayısı")
        ax[1].plot(by.index, by["p_tekrar"], "o-", color="#151515")
        ax[1].axhline(0.5, color="#b3172c", ls="--", lw=1)
        ax[1].set(title="Seri uzunluğuna göre", xlabel="Son serinin uzunluğu", ylabel="P(tekrar)", ylim=(0, 1))
        fig.tight_layout()
        fig.savefig("results.png", dpi=150)
        print("\nGrafik: results.png · Tablolar: per_participant.csv, by_streak_length.csv")
    except ImportError:
        pass


def one_sample(x, label, original=False):
    n = len(x)
    d = x - 0.5
    print(f"=== {label} ===")
    print(f"P(tekrar): ortalama = {x.mean():.3f}, SS = {x.std(ddof=1):.3f}, medyan = {np.median(x):.3f}; "
          f"P(tekrar) < 0.50 olanlar: {(x < 0.5).mean():.0%}")
    try:
        from statsmodels.stats.diagnostic import lilliefors
        D, pl = lilliefors(x, dist="norm")
        print(f"  Normallik (Lilliefors): D = {D:.3f}, p {fmt_p(pl)}")
    except ImportError:
        if n >= 3:
            W, pl = stats.shapiro(x)
            print(f"  Normallik (Shapiro-Wilk): W = {W:.3f}, p {fmt_p(pl)}")
    tt = stats.ttest_1samp(x, 0.5)
    sd = d.std(ddof=1)
    ci = stats.t.interval(0.95, n - 1, loc=x.mean(), scale=stats.sem(x))
    print(f"  Tek örneklem t-testi: t({n - 1}) = {tt.statistic:.2f}, p {fmt_p(tt.pvalue)}, "
          f"Cohen's d = {d.mean() / sd if sd else float('nan'):.2f}, %95 GA [{ci[0]:.3f}, {ci[1]:.3f}]")
    nz = int((d != 0).sum())
    if nz >= 1:
        w = stats.wilcoxon(d, zero_method="wilcox", alternative="two-sided", method="approx")
        z = getattr(w, "zstatistic", None)
        if z is None:
            z = stats.norm.isf(w.pvalue / 2) * np.sign(np.median(d[d != 0]))
        print(f"  Wilcoxon işaretli sıra: Z = {z:.2f}, p {fmt_p(w.pvalue)}, r = {abs(z) / math.sqrt(nz):.2f}"
              f"  ({n - nz} kişi tam 0.50 → düştü)")
    if original:
        print("  Orijinal (Deney 1b, N = 150): Z = −5.56, p < .001, r = .45")
    print()


def fmt_p(p):
    return "< .001" if p < 0.001 else f"= {p:.3f}"


if __name__ == "__main__":
    main()
