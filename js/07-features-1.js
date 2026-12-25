/* =========================
   07-1. 입력 / 내역 / 공휴일 / 엑셀
========================= */

/* =========================
   입력 날짜
========================= */

function updateInputDateText() {

    const hiddenInput =
        document.getElementById("dateInput");

    const text =
        document.getElementById("inputDateText");


    if (!hiddenInput || !text) return;


    if (!hiddenInput.value) {
        hiddenInput.value = getTodayString();
    }


    applyInputDate(hiddenInput.value);

}


function applyInputDate(dateString) {

    const hiddenInput =
        document.getElementById("dateInput");

    if (hiddenInput) {
        hiddenInput.value = dateString;
    }


    const text =
        document.getElementById("inputDateText");

    if (text) {

        const date =
            new Date(dateString + "T00:00:00");

        const weekdays = [
            "일", "월", "화", "수", "목", "금", "토"
        ];

        text.innerText =
            `${date.getFullYear()}년 ${
                date.getMonth() + 1
            }월 ${
                date.getDate()
            }일 (${weekdays[date.getDay()]})`;

        text.dataset.date = dateString;

    }

}

/* =========================
   금액
========================= */

function formatAmountInput() {

    const input =
        document.getElementById("amountInput");

    if (!input) return;


    const isIntegerOnly =
        currentCurrency === "JPY" ||
        currentCurrency === "VND" ||
        currentCurrency === "KRW";


    let raw = input.value.replace(/[^0-9.]/g, "");


    /* 소수점 하나만 */

    const parts = raw.split(".");

    if (parts.length > 2) {
        raw = parts[0] + "." + parts.slice(1).join("");
    }


    if (isIntegerOnly) {
        raw = raw.split(".")[0];
    }


    if (!raw || raw === ".") {
        input.value = "";
        updateExchangeRateDisplay(false);
        return;
    }


    const num = Number(raw);

    if (isNaN(num)) {
        input.value = "";
        updateExchangeRateDisplay(false);
        return;
    }


    if (raw.includes(".")) {

        const [intPart, decPart] = raw.split(".");

        const formattedInt = Number(intPart || 0).toLocaleString("ko-KR");

        input.value = formattedInt + "." + (decPart || "");

    }

    else {

        input.value = num.toLocaleString("ko-KR");

    }


    updateExchangeRateDisplay(false);

}


document.addEventListener(
    "input",
    function(event) {

        if (
            event.target &&
            event.target.id === "amountInput"
        ) {
            formatAmountInput();
        }

    }
);


/* =========================
   지출 / 수입
========================= */

function setType(type) {

    currentType = type;

    selectedCategory = "";
    selectedPayment = "";
    selectedSubject = "";


    document
        .getElementById("expenseBtn")
        .classList.toggle("active", type === "expense");

    document
        .getElementById("incomeBtn")
        .classList.toggle("active", type === "income");


    renderCategoryButtons();
    renderSubjectButtons();
    renderPaymentButtons();

    updateInputAreas();

}


function isMemoEnabledForCurrentType() {

    return currentType === "expense"
        ? settings.memoExpenseEnabled
        : settings.memoIncomeEnabled;

}


function isCategoryEnabledForCurrentType() {

    return currentType === "expense"
        ? settings.categoryExpenseEnabled
        : settings.categoryIncomeEnabled;

}


function isPaymentEnabledForCurrentType() {

    return currentType === "expense"
        ? settings.paymentExpenseEnabled
        : settings.paymentIncomeEnabled;

}


function isSubjectEnabledForCurrentType() {

    return currentType === "expense"
        ? settings.subjectExpenseEnabled
        : settings.subjectIncomeEnabled;

}


function updateInputAreas() {

    const memoArea =
        document.getElementById("memoArea");

    const paymentArea =
        document.getElementById("paymentArea");

    const categoryButtons =
        document.getElementById("categoryButtons");

    const subjectArea =
        document.getElementById("subjectArea");


    if (memoArea) {
        memoArea.style.display =
            isMemoEnabledForCurrentType() ? "block" : "none";
    }

    if (paymentArea) {
        paymentArea.style.display =
            isPaymentEnabledForCurrentType() ? "block" : "none";
    }

    if (categoryButtons) {
        categoryButtons.style.display =
            isCategoryEnabledForCurrentType() ? "grid" : "none";
    }

    if (subjectArea) {
        subjectArea.style.display =
            isSubjectEnabledForCurrentType() ? "block" : "none";
    }

}


/* =========================
   버튼 렌더
========================= */

function renderCategoryButtons() {

    const container =
        document.getElementById("categoryButtons");

    if (!container) return;

    container.innerHTML = "";

    if (!isCategoryEnabledForCurrentType()) return;


    const list = categories[currentType] || [];

    list.forEach(category => {

        const button = document.createElement("button");

        button.type = "button";
        button.className = "category-btn";

        if (category === selectedCategory) {
            button.classList.add("active");
        }

        button.innerText = category;

        button.onclick = function() {
            selectedCategory = category;
            renderCategoryButtons();
        };

        container.appendChild(button);

    });

}


function renderSubjectButtons() {

    const container =
        document.getElementById("subjectButtons");

    if (!container) return;

    container.innerHTML = "";

    if (!isSubjectEnabledForCurrentType()) return;


    subjects.forEach(subject => {

        const button = document.createElement("button");

        button.type = "button";
        button.className = "subject-btn";

        if (subject === selectedSubject) {
            button.classList.add("active");
        }

        button.innerText = subject;

        button.onclick = function() {
            selectedSubject = subject;
            renderSubjectButtons();
        };

        container.appendChild(button);

    });

}


function renderPaymentButtons() {

    const container =
        document.getElementById("paymentButtons");

    if (!container) return;

    container.innerHTML = "";

    if (!isPaymentEnabledForCurrentType()) return;


    paymentMethods.forEach(payment => {

        const button = document.createElement("button");

        button.type = "button";
        button.className = "payment-btn";

        if (payment === selectedPayment) {
            button.classList.add("active");
        }

        button.innerText = payment;

        button.onclick = function() {
            selectedPayment = payment;
            renderPaymentButtons();
        };

        container.appendChild(button);

    });

}


/* =========================
   거래 저장
========================= */

function saveTransaction() {

    const dateInput =
        document.getElementById("dateInput");

    const amountInput =
        document.getElementById("amountInput");

    const memoInput =
        document.getElementById("memoInput");


    const date = dateInput.value;


    const rawAmountStr = amountInput.value.replace(/[^0-9.]/g, "");

    const amount = Number(rawAmountStr);


    const memo = memoInput.value.trim();


    if (!date) {
        appAlert("날짜를 선택해주세요.");
        return;
    }

    if (!amount || amount <= 0) {
        appAlert("금액을 입력해주세요.");
        return;
    }

    if (isCategoryEnabledForCurrentType() && !selectedCategory) {
        appAlert("카테고리를 선택해주세요.");
        return;
    }

    if (isPaymentEnabledForCurrentType() && !selectedPayment) {
        appAlert("결제수단을 선택해주세요.");
        return;
    }

    const subjectEnabled = isSubjectEnabledForCurrentType();

    if (subjectEnabled && !selectedSubject) {
        appAlert("주체를 선택해주세요.");
        return;
    }


    /* 통화 정보 */

    const currency = currentCurrency;

    const exchangeRate =
        currency === "KRW" ? 1 : Number(currentExchangeRate) || 1;

    const amountKRW = convertToKRW(amount, currency, exchangeRate);


    const rateDate = currency === "KRW"
        ? getTodayString()
        : currentRateDate || getTodayString();

    const rateSource = currency === "KRW"
        ? "fixed"
        : currentRateSource || "unknown";


    const newTransaction = {

        id: String(Date.now()) + "-" + Math.random().toString(36).slice(2, 8),

        date: date,

        type: currentType,

        amount: amount,

        currency: currency,

        exchange_rate: exchangeRate,

        amount_krw: amountKRW,

        rate_date: rateDate,

        rate_source: rateSource,

        category:
            isCategoryEnabledForCurrentType() ? selectedCategory : "",

        memo:
            isMemoEnabledForCurrentType() ? memo : "",

        payment:
            isPaymentEnabledForCurrentType() ? selectedPayment : "",

        subject:
            subjectEnabled ? selectedSubject : ""

    };


    transactions.push(newTransaction);

    saveTransactions();

    syncInsertTransaction(newTransaction);


    amountInput.value = "";
    memoInput.value = "";

    selectedCategory = "";
    selectedPayment = "";
    selectedSubject = "";


    renderCategoryButtons();
    renderSubjectButtons();
    renderPaymentButtons();

    renderCalendar();
    renderSelectedDate();


    showSaveToast(
        (newTransaction.type === "expense" ? "지출" : "수입") + "이 저장되었습니다"
    );


    updateExchangeRateDisplay(false);

}


/* =========================
   저장 토스트
========================= */

var saveToastTimer = null;

function showSaveToast(message) {

    const existing =
        document.querySelector(".save-toast");

    if (existing) existing.remove();

    if (saveToastTimer) {
        clearTimeout(saveToastTimer);
        saveToastTimer = null;
    }

    const toast =
        document.createElement("div");

    toast.className = "save-toast";
    toast.textContent = message;

    document.body.appendChild(toast);

    requestAnimationFrame(function() {
        toast.classList.add("active");
    });

    saveToastTimer = setTimeout(function() {

        toast.classList.remove("active");

        setTimeout(function() {
            if (toast.parentNode) toast.remove();
        }, 250);

        saveToastTimer = null;

    }, 1000);

}


function addTransactionForSelectedDate() {

    showScreen("input");

    const dateInput = document.getElementById("dateInput");

    if (dateInput) {
        dateInput.value = selectedDate;
        updateInputDateText();
    }

}



/* =========================
   한국 공휴일
========================= */

function isKoreanHoliday(dateString) {

    const target = new Date(dateString + "T00:00:00");
    const year = target.getFullYear();
    const holidays = {};

    function pad(number) { return String(number).padStart(2, "0"); }

    function dateKey(date) {
        return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
    }

    function addHoliday(date, name) { holidays[dateKey(date)] = name; }

    function addFixed(month, day, name) {
        addHoliday(new Date(year, month - 1, day), name);
    }


    addFixed(1, 1, "신정");
    addFixed(3, 1, "삼일절");

    if (year >= 2026) addFixed(5, 1, "노동절");
    addFixed(5, 5, "어린이날");
    addFixed(6, 6, "현충일");
    if (year >= 2026) addFixed(7, 17, "제헌절");
    addFixed(8, 15, "광복절");
    addFixed(10, 3, "개천절");
    addFixed(10, 9, "한글날");
    addFixed(12, 25, "성탄절");

    if (year === 2026) addFixed(6, 3, "전국동시지방선거일");


    const lunarFormatter = new Intl.DateTimeFormat("en-u-ca-chinese", {
        month: "numeric",
        day: "numeric"
    });

    function getLunar(date) {
        const parts = lunarFormatter.formatToParts(date);
        let month = null, day = null;
        parts.forEach(part => {
            if (part.type === "month") month = Number(part.value);
            if (part.type === "day") day = Number(part.value);
        });
        return { month, day };
    }

    const start = new Date(year, 0, 1);
    const end = new Date(year, 11, 31);
    let seollal = null, buddha = null, chuseok = null;

    for (let date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
        const lunar = getLunar(date);
        if (!lunar.month || !lunar.day) continue;
        if (lunar.month === 1 && lunar.day === 1) seollal = new Date(date);
        if (lunar.month === 4 && lunar.day === 8) buddha = new Date(date);
        if (lunar.month === 8 && lunar.day === 15) chuseok = new Date(date);
    }

    if (seollal) {
        const before = new Date(seollal); before.setDate(before.getDate() - 1);
        const after = new Date(seollal); after.setDate(after.getDate() + 1);
        addHoliday(before, "설날 전날");
        addHoliday(seollal, "설날");
        addHoliday(after, "설날 다음날");
    }

    if (buddha) addHoliday(buddha, "부처님오신날");

    if (chuseok) {
        const before = new Date(chuseok); before.setDate(before.getDate() - 1);
        const after = new Date(chuseok); after.setDate(after.getDate() + 1);
        addHoliday(before, "추석 전날");
        addHoliday(chuseok, "추석");
        addHoliday(after, "추석 다음날");
    }


    const substituteTargets = [
        "삼일절", "부처님오신날", "어린이날", "광복절",
        "개천절", "한글날", "성탄절",
        "설날 전날", "설날", "설날 다음날",
        "추석 전날", "추석", "추석 다음날"
    ];

    const originalHolidayEntries = Object.entries(holidays);

    originalHolidayEntries.forEach(([key, name]) => {
        if (!substituteTargets.includes(name)) return;

        const date = new Date(key + "T00:00:00");
        const day = date.getDay();

        if (day !== 0 && day !== 6) return;

        let substitute = new Date(date);
        substitute.setDate(substitute.getDate() + 1);

        while (holidays[dateKey(substitute)]) {
            substitute.setDate(substitute.getDate() + 1);
        }

        addHoliday(substitute, name + " 대체공휴일");
    });


    return holidays[dateString] || "";

}



/* =========================
   달력
========================= */

function renderCalendar() {

    const calendar = document.getElementById("calendar");
    const title = document.getElementById("calendarTitle");

    if (!calendar || !title) return;


    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    title.innerText = `${year}년 ${month + 1}월`;

    calendar.innerHTML = "";


    const firstDay = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();


    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("div");
        empty.className = "calendar-day empty";
        calendar.appendChild(empty);
    }


    for (let day = 1; day <= lastDate; day++) {

        const cell = document.createElement("div");
        cell.className = "calendar-day";

        const dateString =
            `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

        const date = new Date(year, month, day);
        const dayOfWeek = date.getDay();

        const holidayName = isKoreanHoliday(dateString);

        if (dayOfWeek === 0 || holidayName) {
            cell.classList.add("sunday-holiday");
        }
        else if (dayOfWeek === 6) {
            cell.classList.add("saturday");
        }

        if (holidayName) cell.title = holidayName;

        if (dateString === selectedDate) cell.classList.add("selected");
        if (dateString === getTodayString()) cell.classList.add("today");


        const number = document.createElement("div");
        number.className = "calendar-day-number";
        number.innerText = day;
        cell.appendChild(number);


        const dailyTransactions =
            transactions.filter(t => t.date === dateString);


        let expenseTotal = 0;
        let incomeTotal = 0;

        dailyTransactions.forEach(transaction => {

            /* ★ 원화 환산액 기준 */

            const krw =
                typeof transaction.amount_krw === "number"
                    ? transaction.amount_krw
                    : (Number(transaction.amount) || 0);

            if (transaction.type === "expense") expenseTotal += krw;
            else incomeTotal += krw;

        });


        if (expenseTotal > 0) {
            const amount = document.createElement("div");
            amount.className = "calendar-amount expense";
            amount.innerText = "-" + formatCompactAmount(expenseTotal);
            cell.appendChild(amount);
        }

        if (incomeTotal > 0) {
            const amount = document.createElement("div");
            amount.className = "calendar-amount income";
            amount.innerText = "+" + formatCompactAmount(incomeTotal);
            cell.appendChild(amount);
        }


        cell.onclick = function() {
            selectDate(dateString);
        };

        calendar.appendChild(cell);
    }

}


function selectDate(dateString) {

    selectedDate = dateString;
    historySearchKeyword = "";


    const searchArea = document.getElementById("historySearchArea");
    const searchInput = document.getElementById("historySearchInput");

    if (searchArea) searchArea.classList.remove("active");
    if (searchInput) searchInput.value = "";


    renderCalendar();
    renderSelectedDate();

}


function changeMonth(delta) {

    calendarDate =
        new Date(calendarDate.getFullYear(), calendarDate.getMonth() + delta, 1);

    renderCalendar();

}

/* =========================
   월 선택 피커
========================= */

let monthPickerYear = new Date().getFullYear();
let monthPickerOpen = false;


function toggleMonthPicker() {

    const picker = document.getElementById("monthPicker");
    if (!picker) return;

    if (monthPickerOpen) closeMonthPicker();
    else openMonthPicker();

}


function openMonthPicker() {

    const picker = document.getElementById("monthPicker");
    if (!picker) return;

    monthPickerYear = calendarDate.getFullYear();

    renderMonthPicker();

    picker.classList.add("active");
    monthPickerOpen = true;

    positionMonthPicker();

}


function positionMonthPicker() {

    const pickerInner = document.querySelector(".month-picker-inner");
    const title = document.getElementById("calendarTitle");

    if (!pickerInner || !title) return;

    const anchorRect = title.getBoundingClientRect();
    const viewportHeight = window.innerHeight;

    pickerInner.style.left = "50%";
    pickerInner.style.transform = "translateX(-50%)";

    let top = anchorRect.bottom + 8;
    pickerInner.style.top = top + "px";

    requestAnimationFrame(function() {

        const sheetHeight = pickerInner.offsetHeight;

        if (top + sheetHeight > viewportHeight - 20) {

            const aboveTop = anchorRect.top - sheetHeight - 8;

            if (aboveTop > 20) pickerInner.style.top = aboveTop + "px";
            else pickerInner.style.top = Math.max(20, (viewportHeight - sheetHeight) / 2) + "px";

        }

    });

}


function handleMonthPickerOverlayClick(event) {
    if (event.target.id === "monthPicker") closeMonthPicker();
}


function closeMonthPicker() {

    const picker = document.getElementById("monthPicker");
    const pickerInner = document.querySelector(".month-picker-inner");

    if (picker) picker.classList.remove("active");

    if (pickerInner) {
        pickerInner.style.top = "";
        pickerInner.style.left = "";
        pickerInner.style.transform = "";
    }

    monthPickerOpen = false;

}


function changeMonthPickerYear(delta) {
    monthPickerYear += delta;
    renderMonthPicker();
}


function renderMonthPicker() {

    const yearLabel = document.getElementById("monthPickerYear");
    const monthsContainer = document.getElementById("monthPickerMonths");

    if (!yearLabel || !monthsContainer) return;

    yearLabel.innerText = monthPickerYear + "년";
    monthsContainer.innerHTML = "";


    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();
    const selectedYear = calendarDate.getFullYear();
    const selectedMonth = calendarDate.getMonth();


    for (let m = 0; m < 12; m++) {

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "month-picker-month-btn";
        btn.textContent = (m + 1) + "월";

        if (monthPickerYear === selectedYear && m === selectedMonth) {
            btn.classList.add("selected");
        }

        if (monthPickerYear === currentYear && m === currentMonth) {
            btn.classList.add("current");
        }

        btn.onclick = (function(month) {
            return function() {
                selectMonthFromPicker(monthPickerYear, month);
            };
        })(m);

        monthsContainer.appendChild(btn);

    }

}


function selectMonthFromPicker(year, month) {
    calendarDate = new Date(year, month, 1);
    closeMonthPicker();
    renderCalendar();
}



/* =========================
   내역 검색
========================= */

function toggleHistorySearch() {

    const area = document.getElementById("historySearchArea");
    const input = document.getElementById("historySearchInput");

    if (!area) return;

    area.classList.toggle("active");

    if (area.classList.contains("active")) {
        if (input) input.focus();
    }
    else {
        historySearchKeyword = "";
        if (input) input.value = "";
        renderCalendar();
        renderSelectedDate();
    }

}


function clearHistorySearch() {

    const input = document.getElementById("historySearchInput");

    historySearchKeyword = "";
    if (input) input.value = "";

    renderCalendar();
    renderSelectedDate();

    const area = document.getElementById("historySearchArea");

    if (area && !area.classList.contains("active")) area.classList.add("active");

    if (input) {
        setTimeout(function() { input.focus(); }, 50);
    }

}


document.addEventListener("input", function(event) {
    if (event.target && event.target.id === "historySearchInput") {
        historySearchKeyword = event.target.value.trim();
        renderCalendar();
        renderSelectedDate();
    }
});


function getHistorySearchResults() {

    if (!historySearchKeyword) return [];

    const keyword = historySearchKeyword.toLowerCase();

    return transactions
        .filter(transaction => {
            const memo = transaction.memo || "";
            return memo.toLowerCase().includes(keyword);
        })
        .sort((a, b) => String(b.date).localeCompare(String(a.date)));

}


function formatHistoryResultDate(dateString) {

    const date = new Date(dateString + "T00:00:00");
    const weekdays = [ "일", "월", "화", "수", "목", "금", "토" ];

    return `${date.getMonth() + 1}월 ${date.getDate()}일(${weekdays[date.getDay()]})`;

}


function goToSearchResultDate(dateString) {

    selectedDate = dateString;

    const date = new Date(dateString + "T00:00:00");

    calendarDate = new Date(date.getFullYear(), date.getMonth(), 1);

    const area = document.getElementById("historySearchArea");
    const input = document.getElementById("historySearchInput");

    if (area) area.classList.remove("active");
    if (input) input.value = "";

    historySearchKeyword = "";

    renderCalendar();
    renderSelectedDate();

    const details = document.getElementById("selectedDateTransactions");
    if (details) details.scrollTop = 0;

}



/* =========================
   날짜별 내역
========================= */

function renderSelectedDate() {

    const title = document.getElementById("selectedDateTitle");
    const container = document.getElementById("selectedDateTransactions");

    if (!title || !container) return;

    container.innerHTML = "";


    if (historySearchKeyword) {

        title.innerText = "검색 결과";

        const results = getHistorySearchResults();

        if (results.length === 0) {
            container.innerHTML = `<div class="no-transactions">검색 결과가 없습니다.</div>`;
            return;
        }

        const list = document.createElement("div");
        list.className = "transaction-list";

        results.forEach(transaction => {
            list.appendChild(createTransactionCard(transaction, true));
        });

        container.appendChild(list);
        return;

    }


    const date = new Date(selectedDate + "T00:00:00");

    title.innerText = `${date.getMonth() + 1}월 ${date.getDate()}일 내역`;


    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.className = "selected-date-add-button";
    addButton.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-plus">
        <circle cx="12" cy="12" r="10"></circle>
        <path d="M8 12h8"></path>
        <path d="M12 8v8"></path>
    </svg>`;

    addButton.onclick = addTransactionForSelectedDate;

    title.appendChild(addButton);


    const dailyTransactions =
        transactions
            .filter(t => t.date === selectedDate)
            .sort((a, b) => String(b.id).localeCompare(String(a.id)));


    if (dailyTransactions.length === 0) {
        container.innerHTML = `<div class="no-transactions">내역이 없습니다.</div>`;
        return;
    }

    const list = document.createElement("div");
    list.className = "transaction-list";

    dailyTransactions.forEach(transaction => {
        list.appendChild(createTransactionCard(transaction, false));
    });

    container.appendChild(list);

}



/* =========================
   거래 카드
========================= */

function createTransactionCard(transaction, isSearchResult = false) {

    const card = document.createElement("div");
    card.className = "transaction-card";


    const actions = document.createElement("div");
    actions.className = "swipe-actions";


    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "swipe-edit";
    editButton.innerText = "수정";

    let editHandled = false;
    function handleEdit(event) {
        event.stopPropagation();
        event.preventDefault();
        if (editHandled) return;
        editHandled = true;
        setTimeout(() => { editHandled = false; }, 300);
        editTransaction(transaction.id);
    }
    editButton.addEventListener("click", handleEdit);
    editButton.addEventListener("touchend", handleEdit, { passive: false });


    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "swipe-delete";
    deleteButton.innerText = "삭제";

    let deleteHandled = false;
    function handleDelete(event) {
        event.stopPropagation();
        event.preventDefault();
        if (deleteHandled) return;
        deleteHandled = true;
        setTimeout(() => { deleteHandled = false; }, 300);
        deleteTransaction(transaction.id);
    }
    deleteButton.addEventListener("click", handleDelete);
    deleteButton.addEventListener("touchend", handleDelete, { passive: false });


    actions.appendChild(editButton);
    actions.appendChild(deleteButton);


    const content = document.createElement("div");
    content.className = "transaction-content";


    const left = document.createElement("div");
    left.className = "transaction-left";


    if (isSearchResult) {

        const titleRow = document.createElement("div");
        titleRow.className = "search-result-title";

        const searchDate = document.createElement("button");
        searchDate.type = "button";
        searchDate.className = "search-result-date";
        searchDate.innerText = formatHistoryResultDate(transaction.date);
        searchDate.onclick = function(event) {
            event.stopPropagation();
            goToSearchResultDate(transaction.date);
        };
        titleRow.appendChild(searchDate);

        if (transaction.category) {
            const searchCategory = document.createElement("span");
            searchCategory.className = "search-result-category";
            searchCategory.innerText = transaction.category;
            titleRow.appendChild(searchCategory);
        }

        left.appendChild(titleRow);

    }
    else {
        if (transaction.category) {
            const category = document.createElement("div");
            category.className = "transaction-category";
            category.innerText = transaction.category;
            left.appendChild(category);
        }
    }


    const meta = document.createElement("div");
    meta.className = "transaction-meta";

    const metaParts = [];
    if (transaction.subject) metaParts.push(transaction.subject);
    if (transaction.memo) metaParts.push(transaction.memo);
    if (transaction.payment) metaParts.push(transaction.payment);

    meta.innerText = metaParts.join(" · ");

    if (metaParts.length > 0) left.appendChild(meta);


    /* ★ 금액 표시 (외화면 외화 + 원화 둘 다) */

    const amount = document.createElement("div");
    amount.className = "transaction-amount";

    amount.classList.add(
        transaction.type === "expense" ? "expense" : "income"
    );


    const currency = transaction.currency || "KRW";
    const isForeign = currency !== "KRW";


    if (isForeign) {

        const foreignText =
            formatCurrencyWithSymbol(transaction.amount, currency);

        const krwText =
            (transaction.type === "expense" ? "-" : "+") +
            Number(transaction.amount_krw || 0).toLocaleString("ko-KR") +
            "원";

        amount.innerHTML =
            `<div class="transaction-amount-foreign">${foreignText}</div>` +
            `<div class="transaction-amount-krw">${krwText}</div>`;

    }
    else {

        amount.innerText =
            transaction.type === "expense"
                ? "-" + Number(transaction.amount).toLocaleString("ko-KR") + "원"
                : "+" + Number(transaction.amount).toLocaleString("ko-KR") + "원";

    }


    content.appendChild(left);
    content.appendChild(amount);

    card.appendChild(actions);
    card.appendChild(content);

    initializeSwipe(card);


    /* ★ 길게 누르기 → 환율 정보 (외화일 때만) */

    if (isForeign) {

        let pressTimer = null;

        const startLongPress = function() {
            pressTimer = setTimeout(function() {
                pressTimer = null;
                openRateInfoModal(transaction);
            }, 600);
        };

        const cancelLongPress = function() {
            if (pressTimer) {
                clearTimeout(pressTimer);
                pressTimer = null;
            }
        };

        content.addEventListener("touchstart", startLongPress, { passive: true });
        content.addEventListener("touchend", cancelLongPress);
        content.addEventListener("touchmove", cancelLongPress, { passive: true });
        content.addEventListener("touchcancel", cancelLongPress);

    }


    return card;

}



/* =========================
   거래 스와이프
========================= */

var activeSwipeCards = new WeakSet();


document.addEventListener("touchstart", function(event) {

    const target = event.target;

    document.querySelectorAll(".transaction-content.swiped-open").forEach(function(content) {

        if (!content.contains(target)) {
            content.classList.remove("swiped-open");
            content.style.transition = "transform 0.2s ease";
            content.style.transform = "translateX(0)";
        }

    });

}, { passive: true });


function initializeSwipe(card) {

    if (!card) return;
    if (activeSwipeCards.has(card)) return;

    activeSwipeCards.add(card);


    const content = card.querySelector(".transaction-content");
    if (!content) return;


    let startX = 0;
    let startY = 0;
    let currentX = 0;
    let swiping = false;

    const revealWidth = 130;


    content.addEventListener("touchstart", function(event) {

        const target = event.target;

        if (
            target &&
            target.closest &&
            (target.closest(".swipe-edit") || target.closest(".swipe-delete"))
        ) {
            swiping = false;
            return;
        }

        const touch = event.touches[0];
        startX = touch.clientX;
        startY = touch.clientY;
        currentX = startX;
        swiping = true;
        content.style.transition = "none";

    }, { passive: true });


    content.addEventListener("touchmove", function(event) {

        if (!swiping) return;

        const touch = event.touches[0];
        currentX = touch.clientX;

        const currentY = touch.clientY;
        const diffX = currentX - startX;
        const diffY = currentY - startY;

        if (Math.abs(diffY) > Math.abs(diffX) && Math.abs(diffY) > 8) {
            swiping = false;
            content.style.transition = "";
            return;
        }

        if (diffX < 0) {
            const translateX = Math.max(diffX, -revealWidth);
            content.style.transform = `translateX(${translateX}px)`;
        }
        else if (diffX > 0) {
            const currentTransform = parseFloat(
                getComputedStyle(content).transform.replace(
                    /^matrix\([^,]+,[^,]+,[^,]+,[^,]+,([^,]+),.*\)$/,
                    "$1"
                )
            );

            if (!isNaN(currentTransform) && currentTransform < 0) {
                const translateX = Math.min(0, currentTransform + diffX);
                content.style.transform = `translateX(${translateX}px)`;
            }
        }

    }, { passive: true });


    content.addEventListener("touchend", function() {

        if (!swiping) return;
        swiping = false;

        const diff = currentX - startX;

        content.style.transition = "transform 0.2s ease";

        if (diff < -50) {
            content.style.transform = `translateX(-${revealWidth}px)`;
            content.classList.add("swiped-open");
        }
        else {
            content.style.transform = "translateX(0)";
            content.classList.remove("swiped-open");
        }

        startX = 0;
        startY = 0;
        currentX = 0;

    });

}



/* =========================
   거래 수정 / 삭제
========================= */

var editingTransactionId = null;
var editingCategory = "";
var editingPayment = "";
var editingSubject = "";


function editTransaction(id) {

    const transaction = transactions.find(t => String(t.id) === String(id));
    if (!transaction) return;

    editingTransactionId = transaction.id;

    const currency = transaction.currency || "KRW";
    const isForeign = currency !== "KRW";

    const dateInput = document.getElementById("editDateInput");
    const dateButton = document.getElementById("editDateButton");
    const memoInput = document.getElementById("editMemoInput");
    const amountInput = document.getElementById("editAmountInput");

    const initialDate = transaction.date || getTodayString();

    if (dateInput) dateInput.value = initialDate;

    if (dateButton) {
        dateButton.innerText = initialDate;
        dateButton.onclick = function() {
            openDatepickerSingle(
                dateInput ? dateInput.value : getTodayString(),
                function(picked) {
                    if (dateInput) dateInput.value = picked;
                    dateButton.innerText = picked;
                },
                { anchorId: "editDateButton" }
            );
        };
    }


    /* 메모 */

    const memoEnabled =
        transaction.type === "expense"
            ? settings.memoExpenseEnabled
            : settings.memoIncomeEnabled;

    const memoField = memoInput ? memoInput.closest(".edit-field") : null;
    if (memoField) memoField.style.display = memoEnabled ? "flex" : "none";

    if (memoInput) memoInput.value = transaction.memo || "";


    /* 금액 */

    if (amountInput) {
        const amount = Number(transaction.amount) || 0;
        amountInput.value = isForeign
            ? formatCurrencyAmount(amount, currency)
            : amount.toLocaleString("ko-KR");
        amountInput.dataset.isForeign = isForeign ? "1" : "0";
    }


    /* 카테고리 / 결제수단 / 주체 초기값 */

    editingCategory = transaction.category || "";
    editingPayment = transaction.payment || "";
    editingSubject = transaction.subject || "";

    renderEditChoiceFields(transaction.type);


    /* 모달 열기 */

    const overlay = document.getElementById("editTransactionOverlay");
    if (overlay) overlay.classList.add("active");


    /* 금액 입력 실시간 포맷 */

    if (amountInput && !amountInput.dataset.bound) {
        amountInput.dataset.bound = "1";
        amountInput.addEventListener("input", function() {
            const foreign = amountInput.dataset.isForeign === "1";
            let raw = amountInput.value.replace(/[^0-9.]/g, "");
            const parts = raw.split(".");
            if (parts.length > 2) raw = parts[0] + "." + parts.slice(1).join("");
            if (!foreign) raw = raw.split(".")[0];
            if (!raw || raw === ".") { amountInput.value = ""; return; }
            if (foreign && raw.includes(".")) {
                const [intPart, decPart] = raw.split(".");
                amountInput.value =
                    Number(intPart || 0).toLocaleString("ko-KR") + "." + (decPart || "");
            } else {
                amountInput.value = Number(raw).toLocaleString("ko-KR");
            }
        });
    }

}


function renderEditChoiceFields(type) {

    const isExpense = type === "expense";

    const categoryEnabled = isExpense
        ? settings.categoryExpenseEnabled
        : settings.categoryIncomeEnabled;

    const paymentEnabled = isExpense
        ? settings.paymentExpenseEnabled
        : settings.paymentIncomeEnabled;

    const subjectEnabled = isExpense
        ? settings.subjectExpenseEnabled
        : settings.subjectIncomeEnabled;


    const categoryField = document.getElementById("editCategoryField");
    const paymentField = document.getElementById("editPaymentField");
    const subjectField = document.getElementById("editSubjectField");

    if (categoryField) categoryField.style.display = categoryEnabled ? "flex" : "none";
    if (paymentField) paymentField.style.display = paymentEnabled ? "flex" : "none";
    if (subjectField) subjectField.style.display = subjectEnabled ? "flex" : "none";


    /* 카테고리 */

    const categoryContainer = document.getElementById("editCategoryButtons");
    if (categoryContainer) {
        categoryContainer.innerHTML = "";
        if (categoryEnabled) {
            const list = categories[type] || [];
            list.forEach(name => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "edit-choice-btn";
                if (name === editingCategory) btn.classList.add("active");
                btn.innerText = name;
                btn.onclick = function() {
                    editingCategory = name;
                    renderEditChoiceFields(type);
                };
                categoryContainer.appendChild(btn);
            });
        }
    }


    /* 결제수단 */

    const paymentContainer = document.getElementById("editPaymentButtons");
    if (paymentContainer) {
        paymentContainer.innerHTML = "";
        if (paymentEnabled) {
            paymentMethods.forEach(name => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "edit-choice-btn";
                if (name === editingPayment) btn.classList.add("active");
                btn.innerText = name;
                btn.onclick = function() {
                    editingPayment = name;
                    renderEditChoiceFields(type);
                };
                paymentContainer.appendChild(btn);
            });
        }
    }


    /* 주체 */

    const subjectContainer = document.getElementById("editSubjectButtons");
    if (subjectContainer) {
        subjectContainer.innerHTML = "";
        if (subjectEnabled) {
            subjects.forEach(name => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "edit-choice-btn";
                if (name === editingSubject) btn.classList.add("active");
                btn.innerText = name;
                btn.onclick = function() {
                    editingSubject = name;
                    renderEditChoiceFields(type);
                };
                subjectContainer.appendChild(btn);
            });
        }
    }

}


function closeEditTransactionModal() {
    const overlay = document.getElementById("editTransactionOverlay");
    if (overlay) overlay.classList.remove("active");
    editingTransactionId = null;
    editingCategory = "";
    editingPayment = "";
    editingSubject = "";
}


function confirmEditTransaction() {

    if (editingTransactionId === null) return;

    const transaction =
        transactions.find(t => String(t.id) === String(editingTransactionId));

    if (!transaction) { closeEditTransactionModal(); return; }


    const dateInput = document.getElementById("editDateInput");
    const memoInput = document.getElementById("editMemoInput");
    const amountInput = document.getElementById("editAmountInput");

    const newDate = dateInput ? dateInput.value : transaction.date;
    const newMemo = memoInput ? memoInput.value.trim() : (transaction.memo || "");
    const rawAmount = amountInput ? amountInput.value.replace(/[^0-9.]/g, "") : "";
    const newAmount = Number(rawAmount);

    if (!newDate) { appAlert("날짜를 선택해주세요."); return; }
    if (!newAmount || newAmount <= 0) { appAlert("올바른 금액을 입력해주세요."); return; }


    const isExpense = transaction.type === "expense";

    const categoryEnabled = isExpense
        ? settings.categoryExpenseEnabled
        : settings.categoryIncomeEnabled;

    const paymentEnabled = isExpense
        ? settings.paymentExpenseEnabled
        : settings.paymentIncomeEnabled;

    const subjectEnabled = isExpense
        ? settings.subjectExpenseEnabled
        : settings.subjectIncomeEnabled;

    if (categoryEnabled && !editingCategory) {
        appAlert("카테고리를 선택해주세요.");
        return;
    }

    if (paymentEnabled && !editingPayment) {
        appAlert("결제수단을 선택해주세요.");
        return;
    }

    if (subjectEnabled && !editingSubject) {
        appAlert("주체를 선택해주세요.");
        return;
    }


    const currency = transaction.currency || "KRW";

    transaction.date = newDate;
    transaction.amount = newAmount;
    transaction.memo = newMemo;
    transaction.category = categoryEnabled ? editingCategory : "";
    transaction.payment = paymentEnabled ? editingPayment : "";
    transaction.subject = subjectEnabled ? editingSubject : "";


    if (currency !== "KRW") {
        const rate = Number(transaction.exchange_rate) || 1;
        transaction.amount_krw = convertToKRW(newAmount, currency, rate);
    } else {
        transaction.amount_krw = newAmount;
    }


    saveTransactions();

    syncUpdateTransaction(transaction.id, {
        date: transaction.date,
        amount: transaction.amount,
        amount_krw: transaction.amount_krw,
        memo: transaction.memo,
        category: transaction.category,
        payment: transaction.payment,
        subject: transaction.subject
    });


    closeEditTransactionModal();

    renderCalendar();
    renderSelectedDate();

    const analysisScreen = document.getElementById("analysisScreen");
    if (analysisScreen && analysisScreen.classList.contains("active")) {
        renderAnalysis();
    }

}


function deleteTransaction(id) {

    const transaction = transactions.find(t => String(t.id) === String(id));
    if (!transaction) return;


    appConfirm(
        "이 내역을 삭제할까요?",
        {
            title: "내역 삭제",
            confirmText: "삭제",
            danger: true
        }
    ).then(function(confirmed) {

        if (!confirmed) return;

        transactions = transactions.filter(t => String(t.id) !== String(id));

        saveTransactions();
        syncDeleteTransaction(id);

        renderCalendar();
        renderSelectedDate();

        const analysisScreen = document.getElementById("analysisScreen");

        if (analysisScreen && analysisScreen.classList.contains("active")) {
            renderAnalysis();
        }

    });

}git add .
git commit -m "수정 모달: 날짜/메모/금액/카테고리/결제수단/주체 수정 지원"
git push



/* =========================
   환율 정보 모달 (거래 카드 길게 누르기)
========================= */

function openRateInfoModal(transaction) {

    if (!transaction) return;

    const currency = transaction.currency || "KRW";
    const meta = getCurrencyMeta(currency);

    const lines = [
        `${meta.flag} ${meta.label} (${currency})`,
        `1 ${currency} = ${Number(transaction.exchange_rate || 1).toLocaleString("ko-KR", { maximumFractionDigits: 4 })}원`
    ];


    appAlert(
        lines.join("\n"),
        { title: "환율" }
    );

}



/* =========================
   엑셀 내보내기
========================= */

function setExportDates(start, end) {

    const startInput = document.getElementById("exportStartDate");
    const endInput = document.getElementById("exportEndDate");

    if (startInput) startInput.value = start;
    if (endInput) endInput.value = end;

    updateExportDateTexts();

}


function formatExportDateDisplay(dateString) {

    if (!dateString) return "날짜 선택";

    const date = new Date(dateString + "T00:00:00");

    return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, "0")}.${String(date.getDate()).padStart(2, "0")}`;

}


function updateExportDateTexts() {

    const startInput = document.getElementById("exportStartDate");
    const endInput = document.getElementById("exportEndDate");
    const startText = document.getElementById("exportStartDateText");
    const endText = document.getElementById("exportEndDateText");

    if (startText) {
        startText.innerText = formatExportDateDisplay(startInput ? startInput.value : "");
    }

    if (endText) {
        endText.innerText = formatExportDateDisplay(endInput ? endInput.value : "");
    }

}


function setExportRangeThisMonth() {

    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();

    const start = `${year}-${String(month + 1).padStart(2, "0")}-01`;
    const lastDate = new Date(year, month + 1, 0).getDate();
    const end = `${year}-${String(month + 1).padStart(2, "0")}-${String(lastDate).padStart(2, "0")}`;

    setExportDates(start, end);

}


function setExportRangeLastMonth() {

    const today = new Date();
    const date = new Date(today.getFullYear(), today.getMonth() - 1, 1);

    const year = date.getFullYear();
    const month = date.getMonth();

    const start = `${year}-${String(month + 1).padStart(2, "0")}-01`;
    const lastDate = new Date(year, month + 1, 0).getDate();
    const end = `${year}-${String(month + 1).padStart(2, "0")}-${String(lastDate).padStart(2, "0")}`;

    setExportDates(start, end);

}


function setExportRangeThisYear() {
    const year = new Date().getFullYear();
    setExportDates(`${year}-01-01`, `${year}-12-31`);
}


function setExportRangeAll() {

    if (!transactions.length) {
        setExportDates(getTodayString(), getTodayString());
        return;
    }

    const sorted = [...transactions].sort((a, b) => String(a.date).localeCompare(String(b.date)));

    setExportDates(sorted[0].date, sorted[sorted.length - 1].date);

}


function initializeExportDates() {

    const startInput = document.getElementById("exportStartDate");
    const endInput = document.getElementById("exportEndDate");

    if (!startInput || !endInput) return;

    if (!startInput.value || !endInput.value) setExportRangeThisMonth();
    else updateExportDateTexts();

}


function openExportStartDatePicker() {

    const startInput = document.getElementById("exportStartDate");
    const endInput = document.getElementById("exportEndDate");

    openDatepickerRange(
        startInput ? startInput.value : "",
        endInput ? endInput.value : "",
        "start",
        function(start, end) {
            if (startInput) startInput.value = start;
            if (endInput) endInput.value = end;
            updateExportDateTexts();
        },
        { anchorId: "exportStartDateText" }
    );

}


function openExportEndDatePicker() {

    const startInput = document.getElementById("exportStartDate");
    const endInput = document.getElementById("exportEndDate");

    openDatepickerRange(
        startInput ? startInput.value : "",
        endInput ? endInput.value : "",
        "end",
        function(start, end) {
            if (startInput) startInput.value = start;
            if (endInput) endInput.value = end;
            updateExportDateTexts();
        },
        { anchorId: "exportEndDateText" }
    );

}


function exportTransactionsToExcel() {

    const startInput = document.getElementById("exportStartDate");
    const endInput = document.getElementById("exportEndDate");

    const start = startInput ? startInput.value : "";
    const end = endInput ? endInput.value : "";

    if (!start || !end) {
        appAlert("기간을 선택해주세요.");
        return;
    }

    if (start > end) {
        appAlert("시작일이 종료일보다 늦을 수 없습니다.");
        return;
    }


    const filtered =
        transactions
            .filter(t => t.date >= start && t.date <= end)
            .sort((a, b) =>
                String(a.date).localeCompare(String(b.date)) ||
                String(a.id).localeCompare(String(b.id))
            );


    if (!filtered.length) {
        appAlert("선택한 기간에 내역이 없습니다.");
        return;
    }


    if (typeof XLSX === "undefined") {
        appAlert("엑셀 기능을 불러오지 못했습니다. 인터넷 연결을 확인해주세요.");
        return;
    }


    const rows =
        filtered.map(transaction => ({

            "날짜": transaction.date,

            "구분":
                transaction.type === "expense" ? "지출" : "수입",

            "통화": transaction.currency || "KRW",

            "금액": transaction.amount,

            "적용 환율": transaction.exchange_rate || 1,

            "원화 환산": transaction.amount_krw || transaction.amount,

            "카테고리": transaction.category || "",
            "결제수단": transaction.payment || "",
            "주체": transaction.subject || "",
            "메모": transaction.memo || ""

        }));


    const worksheet = XLSX.utils.json_to_sheet(rows);

    worksheet["!cols"] = [
        { wch: 12 }, { wch: 6 }, { wch: 6 }, { wch: 12 },
        { wch: 10 }, { wch: 12 }, { wch: 12 },
        { wch: 10 }, { wch: 8 }, { wch: 24 }
    ];


    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "거래내역");

    const fileName = `가계부_거래내역_${start}_${end}.xlsx`;


    try {

        const workbookArray = XLSX.write(workbook, { bookType: "xlsx", type: "array" });

        const blob = new Blob(
            [workbookArray],
            { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = fileName;
        link.style.display = "none";

        document.body.appendChild(link);
        link.click();

        setTimeout(function() {
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        }, 1000);

    }
    catch (error) {
        console.error(error);
        XLSX.writeFile(workbook, fileName);
    }

}

window.addEventListener("resize", function() {
    if (monthPickerOpen) positionMonthPicker();
});



/* =========================
   다중 통화 - 통화 선택 모달
========================= */

function openCurrencyPicker() {

    const overlay = document.getElementById("currencyPickerOverlay");
    const list = document.getElementById("currencyPickerList");

    if (!overlay || !list) return;

    list.innerHTML = "";

    const activeCurrencies =
        Array.isArray(settings.currencies) && settings.currencies.length > 0
            ? settings.currencies
            : ["KRW"];


    activeCurrencies.forEach(code => {

        const meta = getCurrencyMeta(code);

        const item = document.createElement("button");
        item.type = "button";
        item.className = "currency-picker-item";

        if (code === currentCurrency) item.classList.add("active");

        const flag = document.createElement("span");
        flag.className = "currency-picker-flag";
        flag.innerText = meta.flag;

        const label = document.createElement("span");
        label.className = "currency-picker-label";
        label.innerText = meta.label;

        const codeEl = document.createElement("span");
        codeEl.className = "currency-picker-code";
        codeEl.innerText = code;

        item.appendChild(flag);
        item.appendChild(label);
        item.appendChild(codeEl);

        item.onclick = function() {
            selectCurrency(code);
            closeCurrencyPicker();
        };

        list.appendChild(item);

    });

    overlay.classList.add("active");

}


function closeCurrencyPicker() {
    const overlay = document.getElementById("currencyPickerOverlay");
    if (overlay) overlay.classList.remove("active");
}


function handleCurrencyPickerOverlayClick(event) {
    if (event.target.id === "currencyPickerOverlay") closeCurrencyPicker();
}


function selectCurrency(code) {

    if (!code) return;
    if (!CURRENCY_LIST.some(c => c.code === code)) return;
    if (!settings.currencies.includes(code)) return;


    currentCurrency = code;
    settings.selectedCurrency = code;
    saveSettings();

    applyCurrencyToInputUI();
    formatAmountInput();

    if (code === "KRW") {
        currentExchangeRate = 1;
        currentRateDate = getTodayString();
        currentRateSource = "fixed";
        updateExchangeRateDisplay(false);
    }
    else {
        currentExchangeRate = 1;
        currentRateDate = "";
        currentRateSource = "";
        refreshExchangeRateForCurrentCurrency();
    }

}