
const form = document.getElementById("bookingForm");
const bookingList = document.getElementById("bookingList");
const message = document.getElementById("message");
const equipmentStatusList = document.getElementById("equipmentStatusList");
const roomStatusList = document.getElementById("roomStatusList");

const equipment = [
    { name: "プロジェクター", status: "available", availableCount: 3 },
    { name: "ノートPC", status: "available", availableCount: 10 }
];
const rooms = ["607教室", "608教室"];
const reservations = [];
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

function addThirtyMinuteOptions(selectId) {
    const select = document.getElementById(selectId);

    for (let hour = 0; hour < 24; hour += 1) {
        for (const minute of [0, 30]) {
            const time = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
            const option = document.createElement("option");
            option.value = time;
            option.textContent = time;
            select.appendChild(option);
        }
    }
}

function isThirtyMinuteTime(time) {
    if (!/^\d{2}:\d{2}$/.test(time)) {
        return false;
    }

    const [hour, minute] = time.split(":").map(Number);
    return hour >= 0 && hour <= 23 && (minute === 0 || minute === 30);
}

addThirtyMinuteOptions("startTime");
addThirtyMinuteOptions("endTime");

form.addEventListener("submit", function (event) {
    event.preventDefault();

    // 入力情報を取得
    const target = document.getElementById("target").value;
    const date = document.getElementById("date").value;
    const startTime = document.getElementById("startTime").value;
    const endTime = document.getElementById("endTime").value;
    const name = document.getElementById("name").value.trim();
    const bookedEquipment = equipment.find(function (item) {
        return item.name === target;
    });

    // 入力チェック
    if (!isThirtyMinuteTime(startTime) || !isThirtyMinuteTime(endTime)) {
        message.textContent = "開始時刻と終了時刻は30分単位で選択してください。";
        message.className = "error";
        return;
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

    // 初期メッセージを削除
    const emptyMessage = document.getElementById("emptyMessage");

    if (emptyMessage) {
        emptyMessage.remove();
    }

    // 予約情報の表示要素を作成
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

    // 予約一覧に追加
    bookingList.appendChild(bookingItem);

    reservations.push({ target, date, startTime, endTime });
    renderRoomStatus();

    if (bookedEquipment) {
        bookedEquipment.availableCount -= 1;
        renderEquipmentStatus();
    }

    // 完了メッセージを表示
    message.textContent = "予約が完了しました！";
    message.className = "success";

    // フォームを初期化
    form.reset();
});
