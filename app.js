/* =====================================================
   STUDYOS - APP.JS
===================================================== */

/* =========================
   STORAGE
========================= */

const STORAGE = {
    tasks: "studyos_tasks",
    notes: "studyos_notes",
    events: "studyos_events",
    expenses: "studyos_expenses",
    study: "studyos_study",
    settings: "studyos_settings"
};


function getData(key, fallback = []) {
    try {
        return JSON.parse(
            localStorage.getItem(key)
        ) ?? fallback;
    } catch {
        return fallback;
    }
}


function saveData(key, data) {
    localStorage.setItem(
        key,
        JSON.stringify(data)
    );
}


/* =========================
   APP STATE
========================= */

let tasks = getData(STORAGE.tasks);
let notes = getData(STORAGE.notes);
let events = getData(STORAGE.events);
let expenses = getData(STORAGE.expenses);

let studyData = getData(STORAGE.study, {
    sessions: [],
    totalMinutes: 0
});

let settings = getData(STORAGE.settings, {
    darkMode: false,
    dailyGoal: 120
});

let currentPage = "dashboard";

let currentNoteId = null;

let calendarDate = new Date();

let selectedDate =
    new Date().toISOString().split("T")[0];


/* =========================
   DOM
========================= */

const $ = id =>
    document.getElementById(id);


/* =========================
   INITIALIZATION
========================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        initializeTheme();
        initializeNavigation();
        initializeTasks();
        initializeTimer();
        initializeCalendar();
        initializeNotes();
        initializeExpenses();
        initializeSettings();

        updateCurrentDate();
        updateDashboard();
        renderTasks();
        renderCalendar();
        renderEvents();
        renderNotes();
        renderExpenses();
        updateProgress();

        setDefaultDates();

    }
);


/* =====================================================
   NAVIGATION
===================================================== */

function initializeNavigation() {

    document
        .querySelectorAll("[data-page]")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    const page =
                        button.dataset.page;

                    showPage(page);

                }
            );

        });


    document
        .querySelectorAll("[data-open-page]")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    showPage(
                        button.dataset.openPage
                    );

                }
            );

        });

}


function showPage(page) {

    currentPage = page;

    document
        .querySelectorAll(".page")
        .forEach(section => {

            section.classList.remove(
                "active-page"
            );

        });


    const target =
        $(page);

    if (target) {
        target.classList.add(
            "active-page"
        );
    }


    document
        .querySelectorAll(
            ".nav-btn, .mobile-btn"
        )
        .forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.page === page
            );

        });


    const titles = {

        dashboard: "Dashboard",
        tasks: "Tasks",
        timer: "Study Timer",
        calendar: "Calendar",
        notes: "Notes",
        progress: "Progress",
        expenses: "Expenses",
        settings: "Settings"

    };


    if ($("pageTitle")) {
        $("pageTitle").textContent =
            titles[page] || "StudyOS";
    }


    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


/* =====================================================
   DATE
===================================================== */

function updateCurrentDate() {

    const date =
        new Date();

    if (!$("currentDate")) return;

    $("currentDate").textContent =
        date.toLocaleDateString(
            undefined,
            {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric"
            }
        );

}


/* =====================================================
   THEME
===================================================== */

function initializeTheme() {

    if (settings.darkMode) {
        document.body.classList.add(
            "dark"
        );
    }


    updateThemeButton();


    $("themeBtn")?.addEventListener(
        "click",
        toggleTheme
    );


    $("settingsThemeBtn")?.addEventListener(
        "click",
        toggleTheme
    );

}


function toggleTheme() {

    settings.darkMode =
        !settings.darkMode;

    document.body.classList.toggle(
        "dark",
        settings.darkMode
    );

    saveData(
        STORAGE.settings,
        settings
    );

    updateThemeButton();

}


function updateThemeButton() {

    const icon =
        settings.darkMode
            ? "☀️"
            : "🌙";

    if ($("themeBtn")) {
        $("themeBtn").textContent =
            icon;
    }

}


/* =====================================================
   TASKS
===================================================== */

function initializeTasks() {

    $("showTaskForm")?.addEventListener(
        "click",
        () => {

            $("taskForm")
                .classList.remove(
                    "hidden"
                );

        }
    );


    $("cancelTask")?.addEventListener(
        "click",
        hideTaskForm
    );


    $("saveTask")?.addEventListener(
        "click",
        addTask
    );


    $("taskSearch")?.addEventListener(
        "input",
        renderTasks
    );


    $("taskFilter")?.addEventListener(
        "change",
        renderTasks
    );


    $("priorityFilter")?.addEventListener(
        "change",
        renderTasks
    );

}


function hideTaskForm() {

    $("taskForm")
        ?.classList.add("hidden");

}


function addTask() {

    const title =
        $("taskTitle")
            .value
            .trim();

    if (!title) {

        alert(
            "Please enter a task title."
        );

        return;
    }


    const task = {

        id: Date.now(),

        title,

        date:
            $("taskDate").value ||
            new Date()
                .toISOString()
                .split("T")[0],

        priority:
            $("taskPriority").value,

        category:
            $("taskCategory").value,

        completed: false,

        createdAt:
            new Date().toISOString()

    };


    tasks.unshift(task);

    saveData(
        STORAGE.tasks,
        tasks
    );


    $("taskTitle").value = "";

    hideTaskForm();

    renderTasks();

    updateDashboard();

}


function toggleTask(id) {

    tasks =
        tasks.map(task => {

            if (task.id === id) {

                return {
                    ...task,
                    completed:
                        !task.completed
                };

            }

            return task;

        });


    saveData(
        STORAGE.tasks,
        tasks
    );

    renderTasks();

    updateDashboard();

}


function deleteTask(id) {

    if (
        !confirm(
            "Delete this task?"
        )
    ) return;


    tasks =
        tasks.filter(
            task => task.id !== id
        );


    saveData(
        STORAGE.tasks,
        tasks
    );

    renderTasks();

    updateDashboard();

}


function renderTasks() {

    const list =
        $("taskList");

    if (!list) return;


    const search =
        $("taskSearch")
            ?.value
            .toLowerCase()
            .trim() || "";


    const filter =
        $("taskFilter")
            ?.value || "all";


    const priority =
        $("priorityFilter")
            ?.value || "all";


    let filtered =
        tasks.filter(task => {

            const matchesSearch =
                task.title
                    .toLowerCase()
                    .includes(search);


            const matchesStatus =
                filter === "all" ||
                (filter === "active" &&
                    !task.completed) ||
                (filter === "completed" &&
                    task.completed);


            const matchesPriority =
                priority === "all" ||
                task.priority === priority;


            return (
                matchesSearch &&
                matchesStatus &&
                matchesPriority
            );

        });


    if (!filtered.length) {

        list.innerHTML = `
            <div class="card">
                <div class="empty-state">
                    <div>📋</div>
                    <h3>No tasks found</h3>
                    <p>Create a task to get started.</p>
                </div>
            </div>
        `;

        updateTaskStats();

        return;
    }


    list.innerHTML =
        filtered.map(task => `

            <div class="
                task-item
                ${task.completed ? "completed" : ""}
            ">

                <div class="task-main">

                    <input
                        class="task-checkbox"
                        type="checkbox"
                        ${task.completed ? "checked" : ""}
                        onchange="toggleTask(${task.id})"
                    >

                    <div class="task-content">

                        <strong>
                            ${escapeHTML(task.title)}
                        </strong>

                        <div class="task-meta">

                            <span class="task-tag">
                                ${escapeHTML(task.category)}
                            </span>

                            <span class="
                                task-tag
                                priority-${task.priority}
                            ">
                                ${capitalize(task.priority)}
                            </span>

                            <span class="task-tag">
                                📅 ${formatDate(task.date)}
                            </span>

                        </div>

                    </div>

                </div>

                <button
                    class="task-delete"
                    onclick="deleteTask(${task.id})"
                    title="Delete">

                    🗑️

                </button>

            </div>

        `).join("");


    updateTaskStats();

}


function updateTaskStats() {

    const total =
        tasks.length;

    const completed =
        tasks.filter(
            task => task.completed
        ).length;

    const pending =
        total - completed;


    if ($("totalTasks"))
        $("totalTasks").textContent =
            total;

    if ($("completedTasks"))
        $("completedTasks").textContent =
            completed;

    if ($("pendingTasks"))
        $("pendingTasks").textContent =
            pending;

}


/* =====================================================
   DASHBOARD
===================================================== */

function updateDashboard() {

    const total =
        tasks.length;

    const completed =
        tasks.filter(
            task => task.completed
        ).length;


    const percentage =
        total
            ? Math.round(
                completed / total * 100
            )
            : 0;


    if ($("dashboardTasks")) {

        $("dashboardTasks").textContent =
            `${completed} / ${total}`;

    }


    if ($("dashboardProgress")) {

        $("dashboardProgress").textContent =
            `${percentage}%`;

    }


    if ($("dashboardProgressBar")) {

        $("dashboardProgressBar")
            .style.width =
                `${percentage}%`;

    }


    updateDashboardTaskList();

    updateDashboardStudy();

    updateDashboardBalance();

}


function updateDashboardTaskList() {

    const list =
        $("dashboardTaskList");

    if (!list) return;


    const today =
        new Date()
            .toISOString()
            .split("T")[0];


    const todayTasks =
        tasks.filter(
            task =>
                task.date === today
        ).slice(0, 5);


    if (!todayTasks.length) {

        list.innerHTML = `
            <div class="empty-state">
                <div>✅</div>
                <h3>No tasks today</h3>
                <p>Enjoy your free time or add a new task.</p>
            </div>
        `;

        return;
    }


    list.innerHTML =
        todayTasks.map(task => `

            <div class="task-item">

                <div class="task-main">

                    <input
                        class="task-checkbox"
                        type="checkbox"
                        ${task.completed ? "checked" : ""}
                        onchange="toggleTask(${task.id})"
                    >

                    <div class="task-content">

                        <strong>
                            ${escapeHTML(task.title)}
                        </strong>

                        <div class="task-meta">

                            <span class="task-tag">
                                ${escapeHTML(task.category)}
                            </span>

                            <span class="
                                task-tag
                                priority-${task.priority}
                            ">
                                ${capitalize(task.priority)}
                            </span>

                        </div>

                    </div>

                </div>

            </div>

        `).join("");

}


function updateDashboardStudy() {

    const today =
        new Date()
            .toISOString()
            .split("T")[0];


    const todayMinutes =
        studyData.sessions
            .filter(
                session =>
                    session.date === today
            )
            .reduce(
                (sum, session) =>
                    sum + session.minutes,
                0
            );


    const goal =
        Number(settings.dailyGoal) || 120;


    const percent =
        Math.min(
            100,
            Math.round(
                todayMinutes / goal * 100
            )
        );


    if ($("dashboardStudyTime"))
        $("dashboardStudyTime")
            .textContent =
                `${todayMinutes} min`;


    if ($("dashboardStudied"))
        $("dashboardStudied")
            .textContent =
                `${todayMinutes} min studied`;


    if ($("dashboardGoal"))
        $("dashboardGoal")
            .textContent =
                `Goal: ${goal} min`;


    if ($("dashboardGoalPercent"))
        $("dashboardGoalPercent")
            .textContent =
                `${percent}%`;

}


function updateDashboardBalance() {

    const income =
        expenses
            .filter(
                item =>
                    item.type === "income"
            )
            .reduce(
                (sum, item) =>
                    sum + Number(item.amount),
                0
            );


    const outgoing =
        expenses
            .filter(
                item =>
                    item.type === "expense"
            )
            .reduce(
                (sum, item) =>
                    sum + Number(item.amount),
                0
            );


    const balance =
        income - outgoing;


    if ($("dashboardBalance")) {

        $("dashboardBalance")
            .textContent =
                `Rs. ${balance.toLocaleString()}`;

    }

}


/* =====================================================
   TIMER
===================================================== */

let timerInterval = null;

let timerSeconds = 25 * 60;

let timerRunning = false;

let timerTotalSeconds = 25 * 60;


function initializeTimer() {

    $("startTimer")?.addEventListener(
        "click",
        startPauseTimer
    );


    $("resetTimer")?.addEventListener(
        "click",
        resetTimer
    );


    $("studyDuration")?.addEventListener(
        "change",
        changeTimerDuration
    );


    updateTimerDisplay();

}


function changeTimerDuration() {

    if (timerRunning) return;


    const minutes =
        Number(
            $("studyDuration").value
        );


    timerSeconds =
        minutes * 60;

    timerTotalSeconds =
        timerSeconds;

    updateTimerDisplay();

}


function startPauseTimer() {

    if (timerRunning) {

        pauseTimer();

        return;
    }


    timerRunning = true;

    $("startTimer").textContent =
        "⏸ Pause";


    timerInterval =
        setInterval(
            () => {

                timerSeconds--;

                updateTimerDisplay();


                if (timerSeconds <= 0) {

                    completeStudySession();

                }

            },
            1000
        );

}


function pauseTimer() {

    timerRunning = false;

    clearInterval(
        timerInterval
    );

    $("startTimer").textContent =
        "▶ Start";

}


function resetTimer() {

    pauseTimer();

    const minutes =
        Number(
            $("studyDuration")?.value
        ) || 25;

    timerSeconds =
        minutes * 60;

    timerTotalSeconds =
        timerSeconds;

    updateTimerDisplay();

}


function completeStudySession() {

    pauseTimer();

    const minutes =
        Math.round(
            timerTotalSeconds / 60
        );


    const today =
        new Date()
            .toISOString()
            .split("T")[0];


    studyData.sessions.push({

        id: Date.now(),

        date: today,

        minutes

    });


    studyData.totalMinutes +=
        minutes;


    saveData(
        STORAGE.study,
        studyData
    );


    alert(
        `🎉 Great job! ${minutes} minute study session completed.`
    );


    resetTimer();

    updateDashboard();

    updateProgress();

}


function updateTimerDisplay() {

    const minutes =
        Math.floor(
            timerSeconds / 60
        );

    const seconds =
        timerSeconds % 60;


    if ($("timerDisplay")) {

        $("timerDisplay")
            .textContent =
                `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

    }


    const percentage =
        timerTotalSeconds
            ? timerSeconds /
              timerTotalSeconds *
              100
            : 0;


    if ($("timerProgress")) {

        $("timerProgress")
            .style.width =
                `${percentage}%`;

    }


    updateTimerStats();

}


function updateTimerStats() {

    const today =
        new Date()
            .toISOString()
            .split("T")[0];


    const todayMinutes =
        studyData.sessions
            .filter(
                session =>
                    session.date === today
            )
            .reduce(
                (sum, session) =>
                    sum + session.minutes,
                0
            );


    const sessions =
        studyData.sessions.length;


    if ($("todayStudyTime"))
        $("todayStudyTime")
            .textContent =
                `${todayMinutes} min`;


    if ($("sessionsCompleted"))
        $("sessionsCompleted")
            .textContent =
                sessions;

}


/* =====================================================
   CALENDAR
===================================================== */

function initializeCalendar() {

    $("prevMonth")?.addEventListener(
        "click",
        () => {

            calendarDate.setMonth(
                calendarDate.getMonth() - 1
            );

            renderCalendar();

        }
    );


    $("nextMonth")?.addEventListener(
        "click",
        () => {

            calendarDate.setMonth(
                calendarDate.getMonth() + 1
            );

            renderCalendar();

        }
    );


    $("addEventBtn")?.addEventListener(
        "click",
        openEventModal
    );


    $("closeEventModal")?.addEventListener(
        "click",
        closeEventModal
    );


    $("cancelEvent")?.addEventListener(
        "click",
        closeEventModal
    );


    $("saveEvent")?.addEventListener(
        "click",
        saveEvent
    );

}


function renderCalendar() {

    const year =
        calendarDate.getFullYear();

    const month =
        calendarDate.getMonth();


    const firstDay =
        new Date(
            year,
            month,
            1
        ).getDay();


    const daysInMonth =
        new Date(
            year,
            month + 1,
            0
        ).getDate();


    const previousMonthDays =
        new Date(
            year,
            month,
            0
        ).getDate();


    $("calendarMonth").textContent =
        new Date(
            year,
            month
        ).toLocaleDateString(
            undefined,
            {
                month: "long",
                year: "numeric"
            }
        );


    const container =
        $("calendarDays");


    container.innerHTML = "";


    for (
        let i = firstDay - 1;
        i >= 0;
        i--
    ) {

        const day =
            previousMonthDays - i;


        container.appendChild(
            createCalendarDay(
                day,
                true,
                year,
                month - 1
            )
        );

    }


    for (
        let day = 1;
        day <= daysInMonth;
        day++
    ) {

        container.appendChild(
            createCalendarDay(
                day,
                false,
                year,
                month
            )
        );

    }


    const totalCells =
        firstDay +
        daysInMonth;


    const remaining =
        totalCells % 7
            ? 7 - totalCells % 7
            : 0;


    for (
        let day = 1;
        day <= remaining;
        day++
    ) {

        container.appendChild(
            createCalendarDay(
                day,
                true,
                year,
                month + 1
            )
        );

    }

}


function createCalendarDay(
    day,
    otherMonth,
    year,
    month
) {

    const div =
        document.createElement(
            "div"
        );


    const date =
        new Date(
            year,
            month,
            day
        );


    const dateString =
        date.toISOString()
            .split("T")[0];


    div.className =
        "calendar-day";


    if (otherMonth)
        div.classList.add(
            "other-month"
        );


    const today =
        new Date()
            .toISOString()
            .split("T")[0];


    if (dateString === today)
        div.classList.add(
            "today"
        );


    if (
        dateString === selectedDate
    )
        div.classList.add(
            "selected"
        );


    const hasEvent =
        events.some(
            event =>
                event.date === dateString
        );


    div.innerHTML = `
        <span class="day-number">
            ${day}
        </span>

        ${
            hasEvent
                ? `<span class="day-event-dot"></span>`
                : ""
        }
    `;


    div.addEventListener(
        "click",
        () => {

            selectedDate =
                dateString;

            renderCalendar();

            $("eventDate").value =
                dateString;

            renderEvents();

        }
    );


    return div;

}


function openEventModal() {

    $("eventModal")
        ?.classList.remove(
            "hidden"
        );


    $("eventDate").value =
        selectedDate;

}


function closeEventModal() {

    $("eventModal")
        ?.classList.add(
            "hidden"
        );

}


function saveEvent() {

    const title =
        $("eventTitle")
            .value
            .trim();

    const date =
        $("eventDate")
            .value;


    if (!title || !date) {

        alert(
            "Please enter event title and date."
        );

        return;
    }


    events.push({

        id: Date.now(),

        title,

        date,

        time:
            $("eventTime").value || ""

    });


    saveData(
        STORAGE.events,
        events
    );


    $("eventTitle").value = "";

    $("eventTime").value = "";

    closeEventModal();

    renderCalendar();

    renderEvents();

}


function deleteEvent(id) {

    events =
        events.filter(
            event =>
                event.id !== id
        );


    saveData(
        STORAGE.events,
        events
    );


    renderCalendar();

    renderEvents();

}


function renderEvents() {

    const list =
        $("eventList");

    if (!list) return;


    const sorted =
        [...events]
            .sort(
                (a, b) =>
                    new Date(
                        `${a.date}T${a.time || "00:00"}`
                    ) -
                    new Date(
                        `${b.date}T${b.time || "00:00"}`
                    )
            );


    if (!sorted.length) {

        list.innerHTML = `
            <div class="empty-state">
                <div>📅</div>
                <h3>No events</h3>
                <p>Add an event to your calendar.</p>
            </div>
        `;

        return;
    }


    list.innerHTML =
        sorted.map(event => `

            <div class="event-item">

                <div>

                    <strong>
                        ${escapeHTML(event.title)}
                    </strong>

                    <small>
                        📅 ${formatDate(event.date)}
                        ${event.time
                            ? ` • ⏰ ${event.time}`
                            : ""}
                    </small>

                </div>

                <button
                    class="event-delete"
                    onclick="deleteEvent(${event.id})">

                    🗑️

                </button>

            </div>

        `).join("");

}


/* =====================================================
   NOTES
===================================================== */

function initializeNotes() {

    $("newNoteBtn")?.addEventListener(
        "click",
        createNote
    );


    $("deleteNote")?.addEventListener(
        "click",
        deleteCurrentNote
    );


    $("noteSearch")?.addEventListener(
        "input",
        renderNotes
    );


    $("noteTitle")?.addEventListener(
        "input",
        saveCurrentNote
    );


    $("noteContent")?.addEventListener(
        "input",
        saveCurrentNote
    );


    if (notes.length) {

        currentNoteId =
            notes[0].id;

        loadCurrentNote();

    }

}


function createNote() {

    const note = {

        id: Date.now(),

        title: "New Note",

        content: "",

        updatedAt:
            new Date().toISOString()

    };


    notes.unshift(note);

    saveData(
        STORAGE.notes,
        notes
    );


    currentNoteId =
        note.id;


    renderNotes();

    loadCurrentNote();

    $("noteTitle")?.focus();

}


function loadCurrentNote() {

    const note =
        notes.find(
            item =>
                item.id === currentNoteId
        );


    if (!note) {

        if ($("noteTitle"))
            $("noteTitle").value = "";

        if ($("noteContent"))
            $("noteContent").value = "";

        return;
    }


    $("noteTitle").value =
        note.title;


    $("noteContent").value =
        note.content;


    $("noteStatus").textContent =
        "Saved";

}


function saveCurrentNote() {

    const note =
        notes.find(
            item =>
                item.id === currentNoteId
        );


    if (!note) return;


    note.title =
        $("noteTitle").value ||
        "Untitled";


    note.content =
        $("noteContent").value;


    note.updatedAt =
        new Date().toISOString();


    saveData(
        STORAGE.notes,
        notes
    );


    $("noteStatus").textContent =
        "Saving...";


    clearTimeout(
        window.noteSaveTimeout
    );


    window.noteSaveTimeout =
        setTimeout(
            () => {

                $("noteStatus")
                    .textContent =
                        "Saved";

                renderNotes();

            },
            500
        );

}


function renderNotes() {

    const list =
        $("notesList");

    if (!list) return;


    const search =
        $("noteSearch")
            ?.value
            .toLowerCase()
            .trim() || "";


    const filtered =
        notes.filter(
            note =>
                note.title
                    .toLowerCase()
                    .includes(search) ||
                note.content
                    .toLowerCase()
                    .includes(search)
        );


    if (!filtered.length) {

        list.innerHTML = `
            <div class="empty-state">
                <div>📝</div>
                <h3>No notes</h3>
            </div>
        `;

        return;
    }


    list.innerHTML =
        filtered.map(note => `

            <div
                class="
                    note-item
                    ${note.id === currentNoteId ? "active" : ""}
                "
                onclick="selectNote(${note.id})">

                <strong>
                    ${escapeHTML(
                        note.title || "Untitled"
                    )}
                </strong>

                <small>
                    ${formatDateTime(
                        note.updatedAt
                    )}
                </small>

            </div>

        `).join("");

}


function selectNote(id) {

    currentNoteId =
        id;

    loadCurrentNote();

    renderNotes();

}


function deleteCurrentNote() {

    if (!currentNoteId)
        return;


    if (
        !confirm(
            "Delete this note?"
        )
    ) return;


    notes =
        notes.filter(
            note =>
                note.id !== currentNoteId
        );


    saveData(
        STORAGE.notes,
        notes
    );


    currentNoteId =
        notes.length
            ? notes[0].id
            : null;


    renderNotes();

    loadCurrentNote();

}


/* =====================================================
   EXPENSES
===================================================== */

function initializeExpenses() {

    $("addExpenseBtn")?.addEventListener(
        "click",
        () => {

            $("expenseForm")
                .classList.remove(
                    "hidden"
                );

        }
    );


    $("cancelExpense")?.addEventListener(
        "click",
        () => {

            $("expenseForm")
                .classList.add(
                    "hidden"
                );

        }
    );


    $("saveExpense")?.addEventListener(
        "click",
        addExpense
    );

}


function addExpense() {

    const amount =
        Number(
            $("expenseAmount").value
        );


    if (!amount || amount <= 0) {

        alert(
            "Please enter a valid amount."
        );

        return;
    }


    const item = {

        id: Date.now(),

        type:
            $("expenseType").value,

        amount,

        category:
            $("expenseCategory").value,

        date:
            $("expenseDate").value ||
            new Date()
                .toISOString()
                .split("T")[0],

        description:
            $("expenseDescription")
                .value
                .trim()

    };


    expenses.unshift(item);

    saveData(
        STORAGE.expenses,
        expenses
    );


    $("expenseAmount").value = "";

    $("expenseDescription").value = "";

    $("expenseForm")
        .classList.add(
            "hidden"
        );


    renderExpenses();

    updateDashboard();

}


function deleteExpense(id) {

    if (
        !confirm(
            "Delete this transaction?"
        )
    ) return;


    expenses =
        expenses.filter(
            item =>
                item.id !== id
        );


    saveData(
        STORAGE.expenses,
        expenses
    );


    renderExpenses();

    updateDashboard();

}


function renderExpenses() {

    const list =
        $("expenseList");

    if (!list) return;


    const income =
        expenses
            .filter(
                item =>
                    item.type === "income"
            )
            .reduce(
                (sum, item) =>
                    sum + Number(item.amount),
                0
            );


    const outgoing =
        expenses
            .filter(
                item =>
                    item.type === "expense"
            )
            .reduce(
                (sum, item) =>
                    sum + Number(item.amount),
                0
            );


    const balance =
        income - outgoing;


    if ($("totalIncome"))
        $("totalIncome")
            .textContent =
                `Rs. ${income.toLocaleString()}`;


    if ($("totalExpenses"))
        $("totalExpenses")
            .textContent =
                `Rs. ${outgoing.toLocaleString()}`;


    if ($("totalBalance"))
        $("totalBalance")
            .textContent =
                `Rs. ${balance.toLocaleString()}`;


    if (!expenses.length) {

        list.innerHTML = `
            <div class="empty-state">
                <div>💰</div>
                <h3>No transactions</h3>
                <p>Add your first income or expense.</p>
            </div>
        `;

        return;
    }


    list.innerHTML =
        expenses.map(item => `

            <div class="expense-item">

                <div class="expense-info">

                    <div class="expense-icon">
                        ${item.type === "income"
                            ? "💵"
                            : "💸"}
                    </div>

                    <div>

                        <strong>
                            ${escapeHTML(
                                item.description ||
                                item.category
                            )}
                        </strong>

                        <small>
                            ${escapeHTML(item.category)}
                            • ${formatDate(item.date)}
                        </small>

                    </div>

                </div>


                <div>

                    <span class="
                        expense-amount
                        ${item.type}
                    ">

                        ${item.type === "income"
                            ? "+"
                            : "-"}
                        Rs. ${Number(item.amount)
                            .toLocaleString()}

                    </span>


                    <button
                        class="expense-delete"
                        onclick="deleteExpense(${item.id})">

                        🗑️

                    </button>

                </div>

            </div>

        `).join("");

}


/* =====================================================
   PROGRESS
===================================================== */

function updateProgress() {

    const today =
        new Date()
            .toISOString()
            .split("T")[0];


    const todayMinutes =
        studyData.sessions
            .filter(
                session =>
                    session.date === today
            )
            .reduce(
                (sum, session) =>
                    sum + session.minutes,
                0
            );


    const weekMinutes =
        getLast7Days()
            .reduce(
                (total, date) =>
                    total +
                    studyData.sessions
                        .filter(
                            session =>
                                session.date === date
                        )
                        .reduce(
                            (sum, session) =>
                                sum +
                                session.minutes,
                            0
                        ),
                0
            );


    if ($("progressToday"))
        $("progressToday")
            .textContent =
                `${todayMinutes} min`;


    if ($("progressWeek"))
        $("progressWeek")
            .textContent =
                `${weekMinutes} min`;


    if ($("progressSessions"))
        $("progressSessions")
            .textContent =
                studyData.sessions.length;


    if ($("studyStreak"))
        $("studyStreak")
            .textContent =
                `${calculateStreak()} days`;


    renderStudyChart();

    updateTimerStats();

}


function renderStudyChart() {

    const chart =
        $("studyChart");

    if (!chart) return;


    const days =
        getLast7Days();


    const labels =
        days.map(
            date =>
                new Date(
                    `${date}T00:00:00`
                ).toLocaleDateString(
                    undefined,
                    {
                        weekday: "short"
                    }
                )
        );


    const values =
        days.map(
            date =>
                studyData.sessions
                    .filter(
                        session =>
                            session.date === date
                    )
                    .reduce(
                        (sum, session) =>
                            sum +
                            session.minutes,
                        0
                    )
        );


    const max =
        Math.max(
            ...values,
            60
        );


    chart.innerHTML =
        values.map(
            (value, index) => {

                const height =
                    Math.max(
                        4,
                        value / max * 160
                    );


                return `

                    <div class="chart-column">

                        <span class="chart-value">
                            ${value}m
                        </span>

                        <div
                            class="chart-bar"
                            style="height:${height}px">
                        </div>

                        <span class="chart-label">
                            ${labels[index]}
                        </span>

                    </div>

                `;

            }
        ).join("");

}


function getLast7Days() {

    const result = [];


    for (
        let i = 6;
        i >= 0;
        i--
    ) {

        const date =
            new Date();


        date.setDate(
            date.getDate() - i
        );


        result.push(
            date.toISOString()
                .split("T")[0]
        );

    }


    return result;

}


function calculateStreak() {

    let streak = 0;

    const dates =
        new Set(
            studyData.sessions
                .map(
                    session =>
                        session.date
                )
        );


    const today =
        new Date();


    for (
        let i = 0;
        i < 365;
        i++
    ) {

        const date =
            new Date(today);


        date.setDate(
            today.getDate() - i
        );


        const dateString =
            date.toISOString()
                .split("T")[0];


        if (dates.has(dateString)) {

            streak++;

        } else {

            break;

        }

    }


    return streak;

}


/* =========================
   DAILY GOAL
========================= */

function initializeSettings() {

    if ($("dailyGoal")) {

        $("dailyGoal").value =
            settings.dailyGoal;

    }


    $("saveGoal")?.addEventListener(
        "click",
        () => {

            const goal =
                Number(
                    $("dailyGoal").value
                );


            if (!goal || goal < 1) {

                alert(
                    "Enter a valid daily goal."
                );

                return;
            }


            settings.dailyGoal =
                goal;


            saveData(
                STORAGE.settings,
                settings
            );


            updateDashboard();

            alert(
                "Daily goal saved!"
            );

        }
    );


    $("exportData")?.addEventListener(
        "click",
        exportData
    );


    $("clearData")?.addEventListener(
        "click",
        clearAllData
    );

}


/* =====================================================
   EXPORT
===================================================== */

function exportData() {

    const data = {

        tasks,

        notes,

        events,

        expenses,

        studyData,

        settings

    };


    const blob =
        new Blob(
            [
                JSON.stringify(
                    data,
                    null,
                    2
                )
            ],
            {
                type:
                    "application/json"
            }
        );


    const url =
        URL.createObjectURL(
            blob
        );


    const link =
        document.createElement(
            "a"
        );


    link.href = url;

    link.download =
        "studyos-backup.json";


    link.click();


    URL.revokeObjectURL(url);

}


/* =====================================================
   CLEAR DATA
===================================================== */

function clearAllData() {

    const answer =
        confirm(
            "Are you sure? This will delete all StudyOS data."
        );


    if (!answer) return;


    Object.values(
        STORAGE
    ).forEach(
        key =>
            localStorage.removeItem(key)
    );


    location.reload();

}


/* =====================================================
   HELPERS
===================================================== */

function formatDate(dateString) {

    if (!dateString)
        return "-";


    return new Date(
        `${dateString}T00:00:00`
    ).toLocaleDateString(
        undefined,
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );

}


function formatDateTime(dateString) {

    if (!dateString)
        return "";


    return new Date(
        dateString
    ).toLocaleDateString(
        undefined,
        {
            day: "numeric",
            month: "short"
        }
    );

}


function capitalize(value) {

    return value
        .charAt(0)
        .toUpperCase() +
        value.slice(1);

}


function escapeHTML(value) {

    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");

}


function setDefaultDates() {

    const today =
        new Date()
            .toISOString()
            .split("T")[0];


    if ($("taskDate"))
        $("taskDate").value =
            today;


    if ($("eventDate"))
        $("eventDate").value =
            today;


    if ($("expenseDate"))
        $("expenseDate").value =
            today;

}


/* =====================================================
   PWA SERVICE WORKER
===================================================== */

if (
    "serviceWorker" in navigator
) {

    window.addEventListener(
        "load",
        () => {

            navigator.serviceWorker
                .register(
                    "service-worker.js"
                )
                .then(
                    registration => {

                        console.log(
                            "StudyOS PWA ready:",
                            registration.scope
                        );

                    }
                )
                .catch(
                    error => {

                        console.log(
                            "PWA registration failed:",
                            error
                        );

                    }
                );

        }
    );

}