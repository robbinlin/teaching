/* 第 1 週實作：用 SAS 核對 Colab 算出的縣市彙總表
   真實世界運動大數據分析專題討論

   使用前：把 Colab 匯出的 w01_county_summary.csv 上傳到 SAS Studio 的 Files (Home)。 */

options validvarname=v7;

/* 1. 讀入 CSV。檔案是 UTF-8 編碼。 */
filename infile "~/w01_county_summary.csv" encoding="utf-8";

proc import datafile=infile out=county dbms=csv replace;
  guessingrows=max;
run;

/* 2. 看資料長什麼樣子：應該是 22 列、4 欄 */
proc contents data=county;
run;

proc print data=county;
run;

/* 3. 三欄的總和，要等於你在 Colab 寫下的三個全國總數 */
proc means data=county sum n;
  var n_rows n_venues n_open_venues;
run;

/* 4. 三種算法各自的第一名 */
proc sort data=county out=by_rows;   by descending n_rows;        run;
proc print data=by_rows(obs=3);      var county n_rows;           run;

proc sort data=county out=by_venues; by descending n_venues;      run;
proc print data=by_venues(obs=3);    var county n_venues;         run;

proc sort data=county out=by_open;   by descending n_open_venues; run;
proc print data=by_open(obs=3);      var county n_open_venues;    run;
