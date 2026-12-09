-- Supabase SQL Editor'da çalıştır. Asıl istatistik testleri için analysis/analysis.py.

-- 1) Durum: kaç kişi başladı, kaç kişi bitirdi
select stats_group,
       count(*)                                          as started,
       count(*) filter (where completed_at is not null)  as completed
from participants
where code <> '000'   -- test kodu
group by rollup (stats_group);

-- 2) Katılımcı başına P(tekrar): son rengin tekrarını tahmin etme oranı
select t.code,
       count(*) filter (where t.repeat is not null)             as answered,
       round(avg(t.repeat::int)::numeric, 3)                     as p_repeat
from trials t
join participants p using (code)
where p.completed_at is not null and p.code <> '000'
group by t.code
order by t.code;

-- 3) Örneklem geneli: katılımcı ortalamalarının ortalaması
with per as (
  select t.code, p.stats_group, avg(t.repeat::int) as p_repeat
  from trials t join participants p using (code)
  where p.completed_at is not null and p.code <> '000' and t.repeat is not null
  group by t.code, p.stats_group
)
select coalesce(stats_group, 'hepsi') as grup, count(*) as n, round(avg(p_repeat)::numeric, 3) as mean_p_repeat,
       round(stddev(p_repeat)::numeric, 3) as sd,
       round((percentile_cont(.5) within group (order by p_repeat))::numeric, 3) as median
from per
group by rollup (stats_group);

-- 4) Son serinin uzunluğuna göre P(tekrar) (orijinaldeki Şekil 5b)
select t.streak_len,
       count(*)                                  as n_trials,
       round(avg(t.repeat::int)::numeric, 3)     as p_repeat
from trials t join participants p using (code)
where p.completed_at is not null and p.code <> '000' and t.repeat is not null
group by t.streak_len
order by t.streak_len;

-- 5) Çubuk (olasılık tahmini): katılımcı başına ortalama tekrar olasılığı (%), gruba göre
with per as (
  select t.code, p.stats_group, avg(t.p_repeat) as slider_p_repeat
  from trials t join participants p using (code)
  where p.completed_at is not null and p.code <> '000' and t.p_repeat is not null
  group by t.code, p.stats_group
)
select coalesce(stats_group, 'hepsi') as grup, count(*) as n,
       round(avg(slider_p_repeat)::numeric, 1) as ort_cubuk_p_tekrar,
       round((percentile_cont(.5) within group (order by slider_p_repeat))::numeric, 1) as medyan
from per
group by rollup (stats_group);

-- 6) Çubuk ile renk seçimi tutarlı mı? (çubuk %50 değilken)
select round(avg(((t.p_repeat > 50) = t.repeat)::int)::numeric, 3) as tutarlilik, count(*) as n_tur
from trials t join participants p using (code)
where p.completed_at is not null and p.code <> '000'
  and t.p_repeat is not null and t.p_repeat <> 50 and t.repeat is not null;
