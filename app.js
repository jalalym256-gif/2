/* ALFAJR PRO - Advanced Tailoring Engine V4.0
   Design: Premium Industrial App
*/

// ۱. مدیریت دیتابیس (IndexedDB) برای ماندگاری ابدی اطلاعات
let db;
const dbRequest = indexedDB.open("ALFAJR_PREMIUM_DB", 4);

dbRequest.onupgradeneeded = (e) => {
    db = e.target.result;
    if (!db.objectStoreNames.contains("customers")) {
        db.createObjectStore("customers", { keyPath: "id" });
    }
};

dbRequest.onsuccess = (e) => {
    db = e.target.result;
    renderAllUI();
};

// ۲. آرایه‌های کامل مدل‌ها (دقیقاً طبق خواسته‌ی شما)
const MODELS = {
    yakhun: ["عربی", "پاکستانی", "ملی", "شهبازی", "خامک", "قاسمی", "آف‌دار", "چپه یخن"],
    astin: ["کفک", "ساده", "بندک", "پر بخیه", "آف‌دار", "لایی", "محرابی", "خامک"],
    daman: ["یک بخیه", "دو بخیه", "ساده", "سند", "مکمل دو بخیه"],
    buttons: ["ضخیم", "فلزی", "مدل‌دار", "ساده", "ریلی", "پت"],
    features: ["جیب رو", "جیب بغل", "سند دار", "بدون سند", "دوبل", "ساده"]
};

let currentSelection = { yakhun: [], astin: [], daman: [], buttons: [], features: [] };
let selectedDeliveryDay = "";

// ۳. تابع تولید آی‌دی ۴ رقمی ثابت
function generateID() {
    return Math.floor(1000 + Math.random() * 9000).toString();
}

// ۴. ساخت رابط کاربری لوکس (مدل‌ها و روزها)
function renderAllUI() {
    const container = document.getElementById('dynamic-models');
    container.innerHTML = "";

    for (let category in MODELS) {
        let title = {yakhun:'مدل یخن', astin:'مدل آستین', daman:'مدل دامن', buttons:'مدل دکمه', features:'ویژگی‌ها'}[category];
        let html = `<div class="card"><h3>${title}</h3><div class="model-group">`;
        MODELS[category].forEach(opt => {
            html += `<button class="opt-btn" onclick="toggleModel('${category}', '${opt}', this)">${opt}</button>`;
        });
        html += `</div></div>`;
        container.innerHTML += html;
    }

    // ساخت دکمه‌های روزهای هفته
    const days = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنج‌شنبه", "جمعه"];
    const dayBox = document.getElementById('days-container');
    days.forEach(day => {
        dayBox.innerHTML += `<button class="opt-btn" onclick="selectDay('${day}', this)">${day}</button>`;
    });
}

function toggleModel(cat, opt, btn) {
    if (currentSelection[cat].includes(opt)) {
        currentSelection[cat] = currentSelection[cat].filter(i => i !== opt);
        btn.classList.remove('active');
    } else {
        currentSelection[cat].push(opt);
        btn.classList.add('active');
    }
}

function selectDay(day, btn) {
    document.querySelectorAll('#days-container .opt-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedDeliveryDay = day;
}

function togglePay() {
    const field = document.getElementById('receivedAmt');
    field.classList.toggle('hidden', !document.getElementById('isReceived').checked);
}

// ۵. تابع ثبت نهایی (با جلوگیری از ثبت تکراری و محاسبه مالی)
let isProcessing = false;
function saveAll() {
    if (isProcessing) return;
    const name = document.getElementById('custName').value;
    if (!name) return alert("لطفاً نام مشتری را وارد کنید");

    isProcessing = true;
    const price = Number(document.getElementById('totalPrice').value) || 0;
    const received = Number(document.getElementById('receivedAmt').value) || 0;
    
    const finalData = {
        id: generateID(),
        name: name,
        phone: document.getElementById('custPhone').value,
        measure: {
            h: document.getElementById('m_height').value, sh1: document.getElementById('m_sh1').value, 
            sh2: document.getElementById('m_sh2').value, a1: document.getElementById('m_a1').value,
            a2: document.getElementById('m_a2').value, a3: document.getElementById('m_a3').value,
            side: document.getElementById('m_side').value, skirt: document.getElementById('m_skirt').value,
            neck: document.getElementById('m_neck').value, under: document.getElementById('m_underarm').value,
            tr: document.getElementById('m_tr').value, cuff: document.getElementById('m_cuff').value,
            waist: document.getElementById('m_waist').value, crotch: document.getElementById('m_crotch').value,
            chak: document.getElementById('m_chak').value, count: document.getElementById('m_count').value,
            fab: document.getElementById('m_fabric').value
        },
        models: currentSelection,
        delivery: selectedDeliveryDay,
        money: { total: price, rec: received, rem: price - received },
        timestamp: new Date().getTime()
    };

    const transaction = db.transaction("customers", "readwrite");
    transaction.objectStore("customers").add(finalData);

    transaction.oncomplete = () => {
        generateInvoice(finalData); // فراخوانی فاکتور چاپ
        setTimeout(() => location.reload(), 3000);
    };
}

// ۶. ساخت فاکتور فیزیکی (مخصوص پرینتر حرارتی)
function generateInvoice(data) {
    const zone = document.getElementById('print-zone');
    zone.innerHTML = `
        <div style="text-align:center;">
            <h2 style="margin:0;">ALFAJR Tailoring</h2>
            <div style="font-size:12px;">Contact: 0799799009</div>
            <hr style="border:1px solid #000">
        </div>
        <table style="width:100%; font-size:14px;">
            <tr><td>مشتری: ${data.name}</td><td>کد: ${data.id}</td></tr>
            <tr><td>تلفن: ${data.phone}</td><td>تحویل: ${data.delivery}</td></tr>
        </table>
        <table class="print-table">
            <tr><td>قد: ${data.measure.h}</td><td>شانه: ${data.measure.sh1}/${data.measure.sh2}</td></tr>
            <tr><td colspan="2">آستین: ${data.measure.a1}-${data.measure.a2}-${data.measure.a3}</td></tr>
            <tr><td>بغل: ${data.measure.side}</td><td>دامن: ${data.measure.skirt}</td></tr>
            <tr><td>گردن: ${data.measure.neck}</td><td>زیربغل: ${data.measure.under}</td></tr>
            <tr><td>شلوار: ${data.measure.tr}</td><td>پاچه: ${data.measure.cuff}</td></tr>
            <tr><td>بر: ${data.measure.waist}</td><td>خشتک: ${data.measure.crotch}</td></tr>
            <tr><td>چاک پتی: ${data.measure.chak}</td><td>تعداد: ${data.measure.count}</td></tr>
        </table>
        <div style="margin:10px 0; border:1px solid #000; padding:5px;">
            <b>مدل یخن:</b> ${data.models.yakhun.join(' + ')}<br>
            <b>مدل دکمه:</b> ${data.models.buttons.join(' + ')}
        </div>
        <div style="border-top:2px solid #000; padding-top:5px;">
            <div>قیمت کل: ${data.money.total}</div>
            <div>رسید شده: ${data.money.rec}</div>
            <div style="font-weight:bold;">باقی‌مانده: ${data.money.rem}</div>
        </div>
    `;
    window.print();
}
