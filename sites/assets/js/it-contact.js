/* =======================================================================
CONFIG — CHỈ CẦN SỬA CÁC GIÁ TRỊ TRONG DẤU NGOẶC KÉP "..." BÊN DƯỚI
======================================================================= */
const CONFIG = {
  companyName: "Công ty CP Dược phẩm Bến Tre",
  deptName: "Phòng Công Nghệ Thông Tin",

  // Trạng thái "Đang trực" / "Ngoài giờ làm việc" được TÍNH TỰ ĐỘNG
  // dựa trên giờ thật của máy đang xem, so với khung giờ khai báo dưới đây.
  // Chủ nhật mặc định luôn là ngoài giờ.
  schedule: {
    weekdayStart: "08:00", // Thứ 2 - Thứ 6, bắt đầu
    weekdayEnd: "17:00", // Thứ 2 - Thứ 6, kết thúc
    saturdayStart: "08:00", // Thứ 7, bắt đầu
    saturdayEnd: "12:00", // Thứ 7, kết thúc
  },
  statusOnlineText: "Đang trực",
  statusOfflineText: "Ngoài giờ làm việc",

  // Link chat Teams của phòng CNTT (link chat trực tiếp hoặc link kênh chung)
  // Cách lấy: mở chat/kênh đó trong Teams > nút "..." > Copy link to chat/channel
  teamsUrl:
    "https://teams.microsoft.com/l/chat/0/0?users=duy.nguyenthanh@bepharco.com",
  teamsLabel: "Microsoft Teams",
  // Tên file trang hướng dẫn đăng nhập email (để cùng thư mục với trang này)
  guideUrl: "huong-dan-mail.html",
  // Tên file trang giới thiệu dành cho nhân viên mới
  welcomeUrl: "gioi-thieu.html",

  // Zalo: khong dung link nua (de tranh lo so dien thoai dang text/href).
  // Lien he Zalo hien thuc hien qua anh QR tinh chen truc tiep trong HTML ben duoi.
  // Neu doi so Zalo, phai tao lai anh QR moi va thay the anh cu trong HTML.

  hoursWeekday: "08:00 – 17:00",
  hoursSaturday: "08:00 – 12:00",

  afterHoursNote:
    "Ngoài giờ làm việc, vui lòng để lại lời nhắn qua Teams hoặc Zalo — bộ phận IT sẽ phản hồi vào giờ làm việc gần nhất.",

  // Đội ngũ hỗ trợ — thêm/bớt người tuỳ ý, copy nguyên 1 dòng { name: "...", role: "..." } để thêm người mới
  team: [],
};
/* ======================================================================= */

document.getElementById("companyName").textContent = CONFIG.companyName;
document.getElementById("deptName").textContent = CONFIG.deptName;
document.getElementById("eyebrow").textContent =
  "Thiết bị được bàn giao bởi " + CONFIG.deptName;

function toMinutes(t) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function isWithinWorkingHours() {
  const now = new Date();
  const day = now.getDay(); // 0 = CN, 1..5 = T2..T6, 6 = T7
  const nowMin = now.getHours() * 60 + now.getMinutes();

  if (day >= 1 && day <= 5) {
    return (
      nowMin >= toMinutes(CONFIG.schedule.weekdayStart) &&
      nowMin < toMinutes(CONFIG.schedule.weekdayEnd)
    );
  }
  if (day === 6) {
    return (
      nowMin >= toMinutes(CONFIG.schedule.saturdayStart) &&
      nowMin < toMinutes(CONFIG.schedule.saturdayEnd)
    );
  }
  return false; // Chủ nhật
}

function renderStatus() {
  const online = isWithinWorkingHours();
  const dot = document.getElementById("statusDot");
  const main = document.getElementById("statusMain");
  const suffix = document.getElementById("statusSuffix");

  dot.classList.toggle("offline", !online);
  main.textContent = online
    ? CONFIG.statusOnlineText
    : CONFIG.statusOfflineText;
  suffix.textContent = online
    ? "sẵn sàng hỗ trợ bạn"
    : "vui lòng để lại lời nhắn, bộ phận IT sẽ phản hồi vào giờ làm việc gần nhất.";
}

renderStatus();
setInterval(renderStatus, 60 * 1000); // tự cập nhật lại mỗi phút, phòng khi ai mở trang để lâu

document.getElementById("btnTeams").href = CONFIG.teamsUrl;
// Link sang trang hướng dẫn: giữ nguyên ?asset=...&date=... (nếu có)
// để khi bấm "← Liên hệ phòng CNTT" quay lại, mã thiết bị / ngày bàn giao vẫn hiện đúng.
document.getElementById("btnGuide").href =
  CONFIG.guideUrl + window.location.search;
document.getElementById("btnWelcome").href =
  CONFIG.welcomeUrl + window.location.search;
document.getElementById("teamsLabel").textContent = CONFIG.teamsLabel;

document.getElementById("hoursT1").textContent = CONFIG.hoursWeekday;
document.getElementById("hoursT2").textContent = CONFIG.hoursSaturday;
document.getElementById("afterHoursNote").textContent =
  CONFIG.afterHoursNote;

const teamListEl = document.getElementById("teamList");
if (teamListEl) {
  teamListEl.innerHTML = CONFIG.team
    .map(function (m) {
      const initials = m.name
        .trim()
        .split(/\s+/)
        .slice(-2)
        .map((w) => w[0])
        .join("")
        .toUpperCase();
      return (
        '<div class="member">' +
        '<div class="avatar">' +
        initials +
        "</div>" +
        "<div>" +
        '<p class="name">' +
        m.name +
        "</p>" +
        '<p class="role">' +
        m.role +
        "</p>" +
        "</div>" +
        "</div>"
      );
    })
    .join("");
}

/* =======================================================================
MÃ THIẾT BỊ / NGÀY BÀN GIAO — RIÊNG CHO TỪNG MÁY (đọc từ URL shortcut)
Ví dụ: ...lien-he-it.html?asset=LAPTOP-0231&date=22-07-2026

Nếu không có asset/date (vd ai đó mở thẳng link gốc, không qua shortcut
của máy nào), trang chuyển sang chế độ "compact": ẩn stamp "ĐÃ BÀN GIAO",
ẩn dòng eyebrow, ẩn luôn phần mã thiết bị/ngày bàn giao ở cuối — vì các
chi tiết đó chỉ có ý nghĩa khi gắn với 1 máy cụ thể.
======================================================================= */
const params = new URLSearchParams(window.location.search);
const assetVal = params.get("asset");
const dateVal = params.get("date");
const hasHandoverInfo = Boolean(assetVal && dateVal);

if (hasHandoverInfo) {
  document.getElementById("stubAsset").textContent = assetVal;
  document.getElementById("stubDate").textContent = dateVal;
  document.getElementById("companyName").style.fontSize = "26.5px";
} else {
  document.getElementById("ticketHead").classList.add("compact");
  ["eyebrow", "sectionAsset", "beginSectionAsset"].forEach(function (id) {
    document.getElementById(id).style.display = "none";
  });
}
