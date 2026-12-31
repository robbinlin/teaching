/* 第 3 週實作：審查 AI 寫的清理程式（場館版，SRDA 會員還沒核准時使用）
   真實世界運動大數據分析專題討論
   使用前：先執行 w03_venues.sas 的第 1 段，建立 venues 資料集。 */

/* ===== 第一部分：AI 寫的程式。可以執行，沒有錯誤訊息，但有四個問題 ===== */

data step1;
  set venues;
  if area_m2 = 0 then area_m2 = .;
  if open in ("免費對外開放使用", "付費對外開放使用") then open_flag = 1;
  else open_flag = 0;
run;

proc sort data=step1 out=step2 nodupkey;
  by venue;
run;

data clean2;
  set step2;
  if cmiss(of _all_) > 0 then delete;
run;

proc means data=clean2 n mean maxdec=3;
  var open_flag year_open;
run;

/* ===== 第二部分：檢查指令。用輸出當證據 ===== */

/* 檢查 1：每一欄的型態 */
proc contents data=venues varnum;
run;

/* 檢查 2：列數帳 */
proc sql;
  select "讀入 venues" as step, count(*) as n from venues
  union all select "step1", count(*) from step1
  union all select "去重後 step2", count(*) from step2
  union all select "clean2", count(*) from clean2;
quit;

/* 檢查 3：哪些欄位還有假零？看最小值 */
proc means data=step1 n nmiss min max maxdec=1;
  var year_open area_m2;
run;

/* 檢查 4：衍生變項的交叉表，包含遺漏 */
proc freq data=step1;
  tables open*open_flag / list missing;
run;

/* 檢查 5：同一個名稱對應幾個地址？ */
proc sql outobs=10;
  select venue, count(distinct address) as n_address
  from venues
  group by venue
  having count(distinct address) > 1
  order by n_address desc;
quit;

/* ===== 第三部分：把修正後的程式寫在這裡 ===== */


/* 對答案：刪除完全重複後 14842 列；open_flag 的分母 14822，平均 0.723 */
