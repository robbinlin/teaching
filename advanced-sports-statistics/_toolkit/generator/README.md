# 練習資料產生器

- `gen-engine.js`：種子亂數、依論文參數產生資料（樣本平均／SD／相關恰等於目標）、輸出 CSV 與 SPSS .sav（UTF-8、變數標籤、數值標籤、測量層級）。
- `gen-ui.js`、`gen-page.html`：產生器頁面；資料代碼格式「運動-方法-樣本數-亂碼」（如 BKB-TT-40-K7Q2M），同代碼產生同一份資料；登入後代碼依帳號固定。
- `verified/*.json`：10 運動 × 7 方法的案例，含出處（DOI）、原文逐字引文、生成參數 spec、老師設定值 assumed、查證說明 notes。
- `original-cases/`：Lovable「Data Dynamo」原始案例（全數無法查證，已替換）。
- `查證說明.md`：查證與替換的規則。

重建：
    python3 build_gen.py <_toolkit> verified <site>/generator/index.html
    python3 build_verify.py verified original-cases <site>/generator/verification/index.html
    python3 inject_links.py <site>      # 第 1、4–8 章作業與首頁加入口
    python3 validate.py                 # 逐案產生資料並檢定
