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
"""
import sys
import math
import numpy as np
import pandas as pd
from scipy import stats

TEST_CODES = {"000"}   # deneme için kullanılan kodlar analize girmez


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
        code = f"{100 + i:03d}"
        bias = np.clip(rng.normal(0.42, 0.12), 0, 1)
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

    x = per.values
    d = x - 0.5
    print(f"{'(SAHTE VERİ) ' if demo else ''}N = {n} katılımcı, {len(t)} tahmin")
    print(f"P(tekrar): ortalama = {x.mean():.3f}, SS = {x.std(ddof=1):.3f}, medyan = {np.median(x):.3f}")
    print(f"P(tekrar) < 0.50 olan katılımcı oranı: {(x < 0.5).mean():.2%}")
    print()

    # Normallik (orijinalde Lilliefors kullanıldı)
    try:
        from statsmodels.stats.diagnostic import lilliefors
        D, pl = lilliefors(x, dist="norm")
        print(f"Normallik (Lilliefors): D = {D:.3f}, p = {pl:.4f}")
    except ImportError:
        W, pl = stats.shapiro(x)
        print(f"Normallik (Shapiro-Wilk): W = {W:.3f}, p = {pl:.4f}  (Lilliefors için: pip install statsmodels)")
    print()

    # 1) Tek örneklem t-testi
    tt = stats.ttest_1samp(x, 0.5)
    cohen_d = d.mean() / d.std(ddof=1)
    ci = stats.t.interval(0.95, n - 1, loc=x.mean(), scale=stats.sem(x))
    print("Tek örneklem t-testi (H0: μ = 0.50)")
    print(f"  t({n - 1}) = {tt.statistic:.2f}, p {fmt_p(tt.pvalue)}, Cohen's d = {cohen_d:.2f}, "
          f"%95 GA [{ci[0]:.3f}, {ci[1]:.3f}]")

    # 2) Wilcoxon işaretli sıra testi (orijinal Deney 1b'nin ana testi)
    w = stats.wilcoxon(d, zero_method="wilcox", alternative="two-sided", method="approx")
    nz = int((d != 0).sum())
    z = getattr(w, "zstatistic", None)
    if z is None:
        z = stats.norm.isf(w.pvalue / 2) * np.sign(np.median(d[d != 0]))
    r = abs(z) / math.sqrt(nz)
    print("Wilcoxon işaretli sıra testi (H0: medyan = 0.50)")
    print(f"  Z = {z:.2f}, p {fmt_p(w.pvalue)}, r = {r:.2f}  ({n - nz} katılımcı tam 0.50 olduğu için düştü)")
    print("  Orijinal (Deney 1b, N = 150): Z = −5.56, p < .001, r = .45")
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
        ax[0].hist(x, bins=np.linspace(0, 1, 19), color="#b3172c", edgecolor="white")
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


def fmt_p(p):
    return "< .001" if p < 0.001 else f"= {p:.3f}"


if __name__ == "__main__":
    main()
