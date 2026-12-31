/* 第 3 週實作：審查 AI 寫的清理程式（主資料集版）
   真實世界運動大數據分析專題討論
   資料：教育部體育署（2021）。108 學年度各級學校學生運動參與情形調查（AI020012）。
         取自中央研究院學術調查研究資料庫（SRDA）。doi:10.6141/TW-SRDA-AI020012-1
   使用前：把自己從 SRDA 下載的 data108.csv 上傳到 SAS Studio 的 Files (Home)。
   原始檔只放在自己的帳號，不貼給 AI，不傳給別人。 */

/* ===== 第一部分：AI 寫的程式。可以執行，沒有錯誤訊息，但有四個問題 ===== */

proc import datafile="~/data108.csv" out=survey dbms=csv replace;
  guessingrows=max;
run;

data step1;
  set survey;
  array q {*} b13-b21;
  do i = 1 to dim(q);
    if q[i] = -1 then q[i] = .;
  end;
  drop i;
  if b9_1a >= 3 and b9_2 = 1 then regular = 1;
  else regular = 0;
run;

proc sort data=step1 out=step2 nodupkey;
  by no;
run;

data clean;
  set step2;
  if cmiss(of _all_) > 0 then delete;
run;

proc means data=clean n mean maxdec=3;
  var regular;
run;

/* ===== 第二部分：檢查指令。用輸出當證據 ===== */

/* 檢查 1：每一欄的型態 */
proc contents data=survey varnum;
run;

/* 檢查 2：列數帳。每一步剩幾列？ */
proc sql;
  select "讀入 survey" as step, count(*) as n from survey
  union all select "step1", count(*) from step1
  union all select "去重後 step2", count(*) from step2
  union all select "clean", count(*) from clean;
quit;

/* 檢查 3：哪些欄位還有 -1？看最小值 */
proc means data=step1 n nmiss min max;
  var _numeric_;
run;

/* 檢查 4：衍生變項的交叉表，包含遺漏 */
proc freq data=step1;
  tables b9_1a*b9_2*regular / list missing;
run;

/* 檢查 5：同一個 no 出現幾次？加上 school 之後呢？ */
proc sql;
  select count(*) as n_rows label="列數",
         count(distinct no) as n_no label="不同的 no",
         count(distinct catx("-", school, no)) as n_school_no label="不同的 school 加 no"
  from survey;
quit;

/* ===== 第三部分：把修正後的程式寫在這裡 ===== */


/* 對答案：分母 33499，平均 0.579 */
