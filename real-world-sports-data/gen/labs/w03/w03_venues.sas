/* 第 3 週示範：場館資料有哪些不乾淨
   真實世界運動大數據分析專題討論
   資料：教育部體育署「全國運動場館資訊」2026-01-22 版，依政府資料開放授權條款使用。
         w03_venues.csv 只保留 10 個欄位，已去掉管理人姓名與電話。
   使用前：把 w03_venues.csv 上傳到 SAS Studio 的 Files (Home)。逐段執行，邊跑邊看 Log。 */

/* 0. 確認 SAS 用 UTF-8。Log 應顯示 UTF-8；如果不是，中文會變成亂碼，請告訴老師。 */
%put 目前的編碼：&sysencoding;

/* 1. 讀入。每一欄的型態與長度都寫清楚，不讓 SAS 自己猜 */
data venues;
  infile "~/w03_venues.csv" dlm="," dsd firstobs=2 truncover lrecl=4000 encoding="utf-8";
  length county_code 8 town $20 venue $120 type $400 open $40
         year_open 8 area_m2 8 lat 8 lon 8 address $200;
  input county_code town $ venue $ type $ open $ year_open area_m2 lat lon address $;
  label year_open="啟用年（民國）" area_m2="總運動空間面積（平方公尺）" open="開放情形";
run;
/* 看 Log：應該讀進 15001 列、10 個變項 */

/* 2. 遺漏、最小值、最大值 */
proc means data=venues n nmiss min max mean median maxdec=1;
  var year_open area_m2 lat lon;
run;
/* 遺漏數都是 0。但是啟用年的最小值是多少？面積呢？緯度的最大值合理嗎？（臺灣大約在 21 到 27 度） */

/* 3. 假零：各有幾列？ */
proc sql;
  select sum(year_open = 0) as year_zero label="啟用年為 0",
         sum(area_m2  = 0) as area_zero label="面積為 0",
         sum(missing(open)) as open_missing label="開放情形空白"
  from venues;
quit;
/* 應該是 61、380、22 */

/* 4. 極端值：面積最大的 8 列 */
proc sort data=venues out=by_area;
  by descending area_m2;
run;
proc print data=by_area(obs=8);
  var venue type area_m2;
run;

/* 5. 類別：同一種場館有幾種寫法？ */
proc freq data=venues order=freq;
  where index(type, "羽球") > 0 or index(type, "排球") > 0;
  tables type;
run;

/* 6. 代碼與內容不符：縣市代碼 9007 是連江縣 */
proc sql;
  select count(*) as n label="代碼為連江縣、地址在金門縣"
  from venues
  where county_code = 9007 and index(address, "金門縣") > 0;
quit;
/* 應該是 88 */

/* 7. 重複：先把重複的列另存出來看，再決定要不要刪 */
proc sort data=venues out=nodup dupout=dups nodupkey;
  by _all_;
run;
proc print data=dups(obs=10);
  var venue type address;
run;
/* 看 Log：應該刪除 159 列，剩 14842 列 */

/* 8. 清理：假零轉成遺漏，並建立衍生變項 */
data clean;
  set nodup;
  if year_open = 0 then year_open = .;
  if area_m2   = 0 then area_m2   = .;
  if missing(open) then open_flag = .;
  else if open = "不對外開放使用" then open_flag = 0;
  else open_flag = 1;
  label open_flag="對外開放（1=是，0=否）";
run;

/* 9. 驗證衍生變項：原始值空白的，open_flag 也要是遺漏 */
proc freq data=clean;
  tables open*open_flag / list missing;
run;
proc means data=clean n mean maxdec=3;
  var open_flag;
run;
/* 應該是 14822 列，平均 0.723 */

/* 10. 籃球場的面積：三種做法 */
proc sql;
  select "全部保留" as method, count(area_m2) as n_rows, mean(area_m2) as avg_area format=10.1, median(area_m2) as med_area format=10.1
    from venues where type = "籃球場"
  union all
  select "0 轉成遺漏", count(area_m2), mean(area_m2), median(area_m2)
    from venues where type = "籃球場" and area_m2 > 0
  union all
  select "再排除超過 20000", count(area_m2), mean(area_m2), median(area_m2)
    from venues where type = "籃球場" and area_m2 > 0 and area_m2 <= 20000;
quit;
