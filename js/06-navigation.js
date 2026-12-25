/* =========================
   06. 화면 전환
========================= */

function showScreen(screenName) {

    if (screenName !== currentScreen) {
        previousScreen = currentScreen;
    }

    currentScreen = screenName;


    document
        .querySelectorAll(".screen")
        .forEach(screen => {

            screen.classList.remove("active");

        });


    const target =
        document.getElementById(
            screenName + "Screen"
        );


    if (target) {
        target.classList.add("active");
    }


    let navScreen = screenName;

    if (
        screenName !== "input" &&
        screenName !== "history" &&
        screenName !== "analysis" &&
        screenName !== "settings"
    ) {

        navScreen = "settings";

    }


    document
        .querySelectorAll(".nav-item")
        .forEach(item => {

            item.classList.toggle(
                "active",
                item.dataset.screen === navScreen
            );

        });


    const pageTitle =
        document.getElementById("pageTitle");

    const headerBackButton =
        document.getElementById("headerBackButton");


    const titleMap = {

        input: "입력",
        history: "내역",
        analysis: "분석",
        settings: "설정",
        inputSettings: "입력 설정",
        usageSettings: "입력항목 설정",
        manageSettings: "카테고리 설정",
        budgetSettings: "예산 설정",
        historyExport: "엑셀로 저장",
        analysisSettings: "분석 설정"

    };


    if (pageTitle) {

        if (screenName === "accountSettings") {

            if (currentUser) {
                pageTitle.innerText = "계정";
            }
            else {
                pageTitle.innerText =
                    currentAuthMode === "signup"
                        ? "회원가입"
                        : "로그인";
            }

        }
        else {
            pageTitle.innerText =
                titleMap[screenName] || "";
        }

    }


    const header =
        document.querySelector(".header");


    if (header) {

        const hideHeader =
            screenName === "input" ||
            screenName === "history" ||
            screenName === "analysis";


        header.classList.toggle("hidden", hideHeader);


        if (headerBackButton) {

            const showBackButton =
                screenName === "settings" ||
                screenName === "inputSettings" ||
                screenName === "usageSettings" ||
                screenName === "manageSettings" ||
                screenName === "budgetSettings" ||
                screenName === "historyExport" ||
                screenName === "analysisSettings" ||
                screenName === "accountSettings";


            headerBackButton.style.display =
                showBackButton ? "flex" : "none";

        }

    }


    if (screenName === "input") {

        updateInputDateText();

        renderCategoryButtons();
        renderSubjectButtons();
        renderPaymentButtons();

        updateInputAreas();

    }


    if (screenName === "history") {

        renderCalendar();
        renderSelectedDate();

    }


    if (
        screenName === "settings" ||
        screenName === "inputSettings" ||
        screenName === "usageSettings" ||
        screenName === "analysisSettings"
    ) {

        updateSettingsUI();

    }


    if (screenName === "manageSettings") {

        renderCategoryManagement();
        renderPaymentManagement();
        renderSubjectManagement();

    }


    if (screenName === "budgetSettings") {
        renderBudgetSettings();
    }


    if (screenName === "analysisSettings") {
        renderAnalysisGroupOrderList();
    }


    if (screenName === "historyExport") {
        initializeExportDates();
    }


    if (screenName === "accountSettings") {

        updateAccountUI();

        if (currentUser) {
            renderAccountMonthSummary();
        }

    }


    if (screenName === "analysis") {

        initializeAnalysisDates();

        renderAnalysis();

    }

}


function goBackFromHeader() {

    if (currentScreen === "inputSettings") {
        showScreen("settings");
        return;
    }


    if (
        currentScreen === "usageSettings" ||
        currentScreen === "manageSettings" ||
        currentScreen === "budgetSettings"
    ) {
        showScreen("inputSettings");
        return;
    }


    if (currentScreen === "historyExport") {
        showScreen("analysisSettings");
        return;
    }


    if (
        currentScreen === "analysisSettings" ||
        currentScreen === "accountSettings"
    ) {
        showScreen("settings");
        return;
    }


    if (currentScreen === "settings") {

        showScreen(
            previousScreen === "settings"
                ? "input"
                : previousScreen
        );

        return;

    }


    showScreen("settings");

}


/* 헤더 우측 프로필 버튼 → 계정 화면 */

function goToAccountFromHeader() {

    showScreen("accountSettings");

}


function toggleSettingsCollapse(bodyId, button) {

    const body =
        document.getElementById(bodyId);

    if (!body) return;


    const isOpen =
        body.classList.contains("open");


    if (isOpen) {

        body.classList.remove("open");

        button.classList.remove("open");

    }

    else {

        body.classList.add("open");

        button.classList.add("open");

    }

}


/* =========================
   탭 간 좌우 스와이프
   입력 ↔ 내역 ↔ 분석 ↔ 설정
========================= */

const TAB_ORDER = [
    "input",
    "history",
    "analysis",
    "settings"
];

const TAB_SWIPE_THRESHOLD = 60;
const TAB_SWIPE_MAX_Y = 80;

let tabSwipeStartX = 0;
let tabSwipeStartY = 0;
let tabSwipeTracking = false;


document.addEventListener(
    "touchstart",
    function(event) {

        /* 공용 모달 열려 있으면 차단 */

        const modal = document.getElementById("appModalOverlay");

        if (
            modal &&
            modal.classList.contains("active")
        ) {
            tabSwipeTracking = false;
            return;
        }


        /* 거래 수정 모달 열려 있으면 차단 */

        const editModal = document.getElementById("editTransactionOverlay");

        if (
            editModal &&
            editModal.classList.contains("active")
        ) {
            tabSwipeTracking = false;
            return;
        }


        /* 수정 모달 내부 칩/박스 영역 차단 */

        if (
            event.target.closest &&
            (
                event.target.closest(".edit-chip-row") ||
                event.target.closest(".edit-modal-box")
            )
        ) {
            tabSwipeTracking = false;
            return;
        }


        if (
            event.target.closest &&
            event.target.closest(".manage-card")
        ) {
            tabSwipeTracking = false;
            return;
        }


        if (
            event.target.closest &&
            event.target.closest(".transaction-card")
        ) {
            tabSwipeTracking = false;
            return;
        }


        if (
            event.target.closest &&
            event.target.closest("#selectedDateTransactions")
        ) {
            tabSwipeTracking = false;
            return;
        }


        if (
            event.target.closest &&
            event.target.closest(".analysis-detail-list")
        ) {
            tabSwipeTracking = false;
            return;
        }


        if (
            event.target.closest &&
            event.target.closest(".card-horizontal-list")
        ) {
            tabSwipeTracking = false;
            return;
        }


        if (
            event.target.closest &&
            (
                event.target.closest(".monthly-chart") ||
                event.target.closest(".history-calendar-fixed")
            )
        ) {
            tabSwipeTracking = false;
            return;
        }


        if (
            currentScreen !== "input" &&
            currentScreen !== "history" &&
            currentScreen !== "analysis" &&
            currentScreen !== "settings"
        ) {
            tabSwipeTracking = false;
            return;
        }


        const tag = (event.target.tagName || "").toLowerCase();

        if (tag === "input" || tag === "textarea") {
            tabSwipeTracking = false;
            return;
        }


        if (event.touches.length !== 1) {
            tabSwipeTracking = false;
            return;
        }


        const touch = event.touches[0];

        tabSwipeStartX = touch.clientX;
        tabSwipeStartY = touch.clientY;

        tabSwipeTracking = true;

    },
    { passive: true }
);


document.addEventListener(
    "touchend",
    function(event) {

        if (!tabSwipeTracking) return;

        tabSwipeTracking = false;


        if (event.changedTouches.length !== 1) return;


        const touch = event.changedTouches[0];

        const diffX = touch.clientX - tabSwipeStartX;
        const diffY = touch.clientY - tabSwipeStartY;


        if (Math.abs(diffY) > TAB_SWIPE_MAX_Y) return;

        if (Math.abs(diffX) < TAB_SWIPE_THRESHOLD) return;

        if (Math.abs(diffY) > Math.abs(diffX)) return;


        const currentIdx = TAB_ORDER.indexOf(currentScreen);

        if (currentIdx === -1) return;


        let targetIdx = currentIdx;


        if (diffX < 0) {
            targetIdx = currentIdx + 1;
        }
        else {
            targetIdx = currentIdx - 1;
        }


        if (targetIdx < 0 || targetIdx >= TAB_ORDER.length) {
            return;
        }


        showScreen(TAB_ORDER[targetIdx]);

    },
    { passive: true }
);


document.addEventListener(
    "touchcancel",
    function() {
        tabSwipeTracking = false;
    }
);