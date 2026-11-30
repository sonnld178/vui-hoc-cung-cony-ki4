/**
 * Google Apps Script nhận kết quả bài làm "Vui học cùng Cony - Kì 4"
 * và lưu vào Google Sheet.
 *
 * Cách cài đặt:
 * 1. Mở Google Sheet muốn lưu điểm -> Tiện ích mở rộng -> Apps Script.
 * 2. Xóa hết code mặc định, dán toàn bộ file này vào và bấm Lưu (Ctrl + S).
 * 3. Bấm Triển khai (Deploy) -> Tùy chọn triển khai mới (New deployment).
 * 4. Chọn loại: Ứng dụng web (Web app)
 *    - Thực thi với tư cách (Execute as): Tôi (Me)
 *    - Ai có quyền truy cập (Who has access): Bất kỳ ai (Anyone)
 * 5. Bấm Triển khai -> Cấp quyền -> Copy URL có đuôi /exec.
 */

const SHEET_NAME = "Kết quả Kì 4";
const HEADERS = [
  "Thời gian nộp",
  "Họ và tên",
  "Lớp",
  "Câu 1",
  "KQ Câu 1",
  "Câu 2",
  "KQ Câu 2",
  "Câu 3 (1)",
  "KQ 3.1",
  "Câu 3 (2)",
  "KQ 3.2",
  "Tổng điểm",
  "Thời gian làm (giây)",
  "Mã nộp",
];

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({ ok: true, message: "Cony Kì 4 Webhook đang hoạt động!" })
  ).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    const raw =
      (e && e.postData && e.postData.contents) ||
      (e && e.parameter && e.parameter.data) ||
      "{}";
    const data = JSON.parse(raw);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
    }

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
      headerRange.setFontWeight("bold");
      headerRange.setBackground("#cfe3e8");
      sheet.setFrozenRows(1);
    }

    // Chống trùng lặp nếu học sinh bấm Gửi lại nhiều lần cho cùng 1 lượt nộp
    const subId = String(data.submissionId || "").trim();
    if (subId && sheet.getLastRow() > 1) {
      const checkRows = Math.min(100, sheet.getLastRow() - 1);
      const startRow = sheet.getLastRow() - checkRows + 1;
      const existingIds = sheet
        .getRange(startRow, HEADERS.length, checkRows, 1)
        .getValues()
        .flat();
      if (existingIds.indexOf(subId) !== -1) {
        return ContentService.createTextOutput(
          JSON.stringify({ ok: true, duplicate: true })
        ).setMimeType(ContentService.MimeType.JSON);
      }
    }

    const nowText = Utilities.formatDate(
      new Date(),
      "Asia/Ho_Chi_Minh",
      "dd/MM/yyyy HH:mm:ss"
    );

    const row = [
      nowText,
      data.studentName || "",
      data.studentClass || "",
      data.q1Answer || "",
      data.q1Correct ? "Đúng" : "Sai",
      data.q2Answer || "",
      data.q2Correct ? "Đúng" : "Sai",
      data.q3Blank1 || "",
      data.q3Blank1Correct ? "Đúng" : "Sai",
      data.q3Blank2 || "",
      data.q3Blank2Correct ? "Đúng" : "Sai",
      `${data.score ?? 0}/${data.maxScore ?? 4}`,
      data.durationSec ?? 0,
      subId,
    ];

    sheet.appendRow(row);

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
