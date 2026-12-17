let bookings = [];
const form = document.getElementById("bookingForm");
const bookingList = document.getElementById("bookingList");
const message = document.getElementById("message");
const equipmentStatusList = document.getElementById("equipmentStatusList");
const roomStatusList = document.getElementById("roomStatusList");
const customTimeFields = document.getElementById("customTimeFields");
const periodTimeFields = document.getElementById("periodTimeFields");

const periods = [
    { number: 1, start: "09:20", end: "10:50" },
    { number: 2, start: "11:00", end: "12:30" },
    { number: 3, start: "13:20", end: "14:50" },
    { number: 4, start: "15:00", end: "16:30" },
    { number: 5, start: "16:40", end: "18:10" },
    { number: 6, start: "18:20", end: "19:50" }
];
const equipment = [
    { name: "プロジェクター", status: "available", availableCount: 3, totalCount: 3 },
    { name: "ノートPC", status: "available", availableCount: 10, totalCount: 10 }
];
const rooms = ["607教室", "608教室"];
const reservations = [];
let selectedStartPeriod = null;
let selectedEndPeriod = null;
const equipmentStatusLabels = {
    loaned: "貸出中",
    available: "貸出可能",
    broken: "故障中"
};

function renderEquipmentStatus() {
    equipmentStatusList.replaceChildren();
    equipment.forEach(function (equipmentItem) {
        const item = document.createElement("div");
        item.className = "equipment-item";
        const name = document.createElement("span");
        name.className = "equipment-name";
        name.textContent = equipmentItem.name;
        const status = equipmentItem.availableCount === 0 ? "loaned" : equipmentItem.status;
        const statusLabel = document.createElement("span");
        statusLabel.className = `equipment-status equipment-status--${status}`;
        statusLabel.textContent = equipmentStatusLabels[status];
        const quantity = document.createElement("span");
        quantity.className = "equipment-quantity";
        quantity.textContent = `残り：${equipmentItem.availableCount}台`;
        item.append(name, statusLabel, quantity);
        equipmentStatusList.appendChild(item);
    });
}
renderEquipmentStatus();

function renderRoomStatus() {
    roomStatusList.replaceChildren();
    const now = new Date();
    const currentDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    rooms.forEach(function (room) {
        const isLoaned = reservations.some(function (reservation) {
            return reservation.target === room
                && reservation.date === currentDate
                && reservation.startTime <= currentTime
                && reservation.endTime > currentTime;
        });
        const status = isLoaned ? "loaned" : "available";
        const item = document.createElement("div");
        item.className = "room-item";
        const name = document.createElement("span");
        name.textContent = room;
        const statusLabel = document.createElement("span");
        statusLabel.className = `equipment-status equipment-status--${status}`;
        statusLabel.textContent = equipmentStatusLabels[status];
        item.append(name, statusLabel);
        roomStatusList.appendChild(item);
    });
}
renderRoomStatus();
setInterval(renderRoomStatus, 60 * 1000);

function addTimeOptions(hourSelectId, minuteSelectId) {
    const hourSelect = document.getElementById(hourSelectId);
    const minuteSelect = document.getElementById(minuteSelectId);
    for (let hour = 8; hour <= 20; hour += 1) {
        const option = document.createElement("option");
        option.value = String(hour).padStart(2, "0");
        option.textContent = option.value;
        hourSelect.appendChild(option);
    }
    function updateMinuteOptions() {
        const selectedMinute = minuteSelect.value;
        while (minuteSelect.options.length > 1) {
            minuteSelect.remove(1);
        }
        const availableMinutes = hourSelect.value === "20" ? [0] : [0, 30];
        availableMinutes.forEach(function (minute) {
            const option = document.createElement("option");
            option.value = String(minute).padStart(2, "0");
            option.textContent = option.value;
            minuteSelect.appendChild(option);
        });
        minuteSelect.value = availableMinutes.some(function (minute) {
            return String(minute).padStart(2, "0") === selectedMinute;
        }) ? selectedMinute : "";
    }
    updateMinuteOptions();
    hourSelect.addEventListener("change", updateMinuteOptions);
}

function isThirtyMinuteTime(hour, minute) {
    const time = `${hour}:${minute}`;
    if (!/^\d{2}:\d{2}$/.test(time)) {
        return false;
    }
    const numericHour = Number(hour);
    return numericHour >= 8 && numericHour <= 20
        && (minute === "00" || (minute === "30" && numericHour < 20));
}

function addPeriodOptions() {
    const startPeriodButtons = document.getElementById("startPeriodButtons");
    const endPeriodButtons = document.getElementById("endPeriodButtons");
    startPeriodButtons.replaceChildren();
    endPeriodButtons.replaceChildren();
    periods.forEach(function (period) {
        const startButton = document.createElement("button");
        startButton.type = "button";
        startButton.className = "period-button";
        startButton.dataset.periodNumber = String(period.number);
        startButton.textContent = `${period.number}限\n${period.start}～${period.end}`;
        startButton.addEventListener("click", function () {
            selectedStartPeriod = period;
            if (!selectedEndPeriod || selectedEndPeriod.number < period.number) {
                selectedEndPeriod = period;
            }
            updatePeriodButtonStates();
        });
        const endButton = document.createElement("button");
        endButton.type = "button";
        endButton.className = "period-button";
        endButton.dataset.periodNumber = String(period.number);
        endButton.textContent = `${period.number}限\n${period.start}～${period.end}`;
        endButton.addEventListener("click", function () {
            selectedEndPeriod = period;
            updatePeriodButtonStates();
        });
        startPeriodButtons.appendChild(startButton);
        endPeriodButtons.appendChild(endButton);
    });
    updatePeriodButtonStates();
}

function updatePeriodButtonStates() {
    document.querySelectorAll("#startPeriodButtons .period-button").forEach(function (button) {
        button.setAttribute("aria-pressed", String(Number(button.dataset.periodNumber) === selectedStartPeriod?.number));
    });
    document.querySelectorAll("#endPeriodButtons .period-button").forEach(function (button) {
        const periodNumber = Number(button.dataset.periodNumber);
        button.disabled = !selectedStartPeriod || periodNumber < selectedStartPeriod.number;
        button.setAttribute("aria-pressed", String(periodNumber === selectedEndPeriod?.number));
    });
}

function updateTimeMode() {
    const isPeriodMode = document.querySelector('input[name="timeMode"]:checked').value === "period";
    customTimeFields.hidden = isPeriodMode;
    periodTimeFields.hidden = !isPeriodMode;
    customTimeFields.querySelectorAll("select").forEach(function (select) {
        select.disabled = isPeriodMode;
    });
}

addTimeOptions("startHour", "startMinute");
addTimeOptions("endHour", "endMinute");
addPeriodOptions();
updateTimeMode();

document.querySelectorAll('input[name="timeMode"]').forEach(function (radio) {
    radio.addEventListener("change", updateTimeMode);
});

function addBookingItem(target, date, startTime, endTime, name) {
    const bookingItem = document.createElement("div");
    bookingItem.className = "booking-item";
    const details = [
        `予約対象：${target}`,
        `予約日：${date}`,
        `利用時間：${startTime} ～ ${endTime}`,
        `予約者：${name}`
    ];
    details.forEach(function (detail) {
        const p = document.createElement("p");
        p.textContent = detail;
        bookingItem.appendChild(p);
    });

    // 田中の予約だけ削除できる
    if (name === "田中") {
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "削除";
        deleteButton.addEventListener("click", function () {
            bookingItem.remove();
            bookings = bookings.filter(function (b) {
                return !(b.target === target && b.booking_date === date && b.name === name);
            });
        });
        bookingItem.appendChild(deleteButton);
    }

    bookingList.appendChild(bookingItem);
}

form.addEventListener("submit", function (event) {
    event.preventDefault();
    const target = document.getElementById("target").value;
    const date = document.getElementById("date").value;
    const startHour = document.getElementById("startHour").value;
    const startMinute = document.getElementById("startMinute").value;
    const endHour = document.getElementById("endHour").value;
    const endMinute = document.getElementById("endMinute").value;
    const isPeriodMode = document.querySelector('input[name="timeMode"]:checked').value === "period";
    let startTime;
    let endTime;
    const name = document.getElementById("name").value.trim();
    const bookedEquipment = equipment.find(function (item) {
        return item.name === target;
    });

    if (isPeriodMode) {
        if (!selectedStartPeriod || !selectedEndPeriod) {
            message.textContent = "開始時限と終了時限を選択してください。";
            message.className = "error";
            return;
        }
        startTime = selectedStartPeriod.start;
        endTime = selectedEndPeriod.end;
    } else {
        if (!isThirtyMinuteTime(startHour, startMinute) || !isThirtyMinuteTime(endHour, endMinute)) {
            message.textContent = "開始時刻と終了時刻は30分単位で選択してください。";
            message.className = "error";
            return;
        }
        startTime = `${startHour}:${startMinute}`;
        endTime = `${endHour}:${endMinute}`;
    }

    if (startTime >= endTime) {
        message.textContent = "終了時刻は開始時刻より後にしてください。";
        message.className = "error";
        return;
    }
    if (!name) {
        message.textContent = "予約者名を入力してください。";
        message.className = "error";
        return;
    }
    if (bookedEquipment && bookedEquipment.availableCount <= 0) {
        message.textContent = `${target}は貸出可能な機材がありません。`;
        message.className = "error";
        return;
    }

    const overlapCount = bookings.filter(function (b) {
        return b.target === target
            && b.booking_date === date
            && startTime < b.end_time.slice(0, 5)
            && endTime > b.start_time.slice(0, 5);
    }).length;
    const limit = bookedEquipment ? bookedEquipment.totalCount : 1;
    if (overlapCount >= limit) {
        message.textContent = "その時間帯は既に予約が入っています。";
        message.className = "error";
        return;
    }

    const emptyMessage = document.getElementById("emptyMessage");
    if (emptyMessage) {
        emptyMessage.remove();
    }

    bookings.push({
        target: target,
        booking_date: date,
        start_time: startTime + ":00",
        end_time: endTime + ":00",
        name: name
    });
    addBookingItem(target, date, startTime, endTime, name);
    reservations.push({ target, date, startTime, endTime });
    renderRoomStatus();

    if (bookedEquipment) {
        bookedEquipment.availableCount -= 1;
        renderEquipmentStatus();
    }

    message.textContent = "予約が完了しました！";
    message.className = "success";
    form.reset();
    selectedStartPeriod = null;
    selectedEndPeriod = null;
    addPeriodOptions();
    updateTimeMode();
});

// ダミーデータ（dummy.jsonを統合）
const dummyBookings = [
    { id: 1, target: "607教室", booking_date: "2026-12-11", start_time: "10:00:00", end_time: "11:00:00", name: "佐々木" },
    { id: 2, target: "607教室", booking_date: "2026-12-11", start_time: "11:00:00", end_time: "12:00:00", name: "佐藤" },
    { id: 3, target: "608教室", booking_date: "2026-12-11", start_time: "13:20:00", end_time: "14:50:00", name: "鈴木" },
    { id: 4, target: "プロジェクター", booking_date: "2026-12-12", start_time: "09:20:00", end_time: "10:50:00", name: "高橋" },
    { id: 5, target: "ノートPC", booking_date: "2026-12-12", start_time: "15:00:00", end_time: "16:30:00", name: "伊藤" }
];

bookings = dummyBookings;
const emptyMessage = document.getElementById("emptyMessage");
if (emptyMessage && dummyBookings.length > 0) {
    emptyMessage.remove();
}
dummyBookings.forEach(function (b) {
    addBookingItem(b.target, b.booking_date, b.start_time.slice(0, 5), b.end_time.slice(0, 5), b.name);
});
// 修正