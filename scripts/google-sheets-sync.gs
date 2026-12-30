/**
 * SIAM (สยาม) — Google Sheets -> Supabase Auto-Publish Script
 *
 * โครงสร้างคอลัมน์ใน Google Sheets (แถว 1 = หัวตาราง, แถว 2+ = ข้อมูลจาก Google Form):
 *   Col A (1): Timestamp
 *   Col B (2): ชื่อเกม / ชื่อสตูดิโอ หรือผู้พัฒนา  (เช่น "Krung Thep Blade / Naga Studio")
 *   Col C (3): ลักษณะเกม (คำอธิบายเกม)
 *   Col D (4): ลิงก์ ไฟล์เกม หรือเดโม WebGL
 *   Col E (5): ลิงก์ภาพ Key Art (16:9) และ Screenshot 2–4 ภาพ
 *   Col F (6): ช่องทางติดต่อกลับ (เก็บแบบส่วนตัวใน Supabase ไม่แสดงสาธารณะ)
 *   Col G (7): Status (Dropdown: Pending / Approved / Rejected)
 *
 * วิธีตั้งค่า Trigger (สำคัญมาก — ห้ามใช้ชื่อ onEdit แบบ Simple Trigger เพราะ Google บล็อก UrlFetchApp):
 *   1. เปิด Google Sheets -> Extensions (ส่วนขยาย) -> Apps Script
 *   2. วางโค้ดนี้ทั้งหมด แล้วใส่ SUPABASE_SERVICE_ROLE_KEY ด้านล่าง (หรือเก็บใน Script Properties)
 *   3. กดไอคอนรูปนาฬิกาปลุก (Triggers / ทริกเกอร์) ด้านซ้าย -> "+ Add Trigger"
 *      - Choose which function to run: onSheetEdit
 *      - Select event source: From spreadsheet
 *      - Select event type: On edit
 *      - กด Save และกด Allow สิทธิ์ให้สคริปต์เชื่อมต่อภายนอก
 */

// =============================================================================
// 1. ตั้งค่า Supabase ของคุณตรงนี้ (ห้ามแชร์ Service Role Key ให้ผู้อื่น)
// =============================================================================
var SUPABASE_URL = "https://lbyjbomqpfrxaumdyteq.supabase.co";
var SUPABASE_SERVICE_ROLE_KEY = "YOUR_SUPABASE_SERVICE_ROLE_KEY_HERE"; // <-- วาง Secret / service_role key จาก Supabase Dashboard -> Project Settings -> API Keys

// คอลัมน์ใน Google Sheets (1-indexed)
var COL_TITLE_DEV = 2; // B
var COL_DESC      = 3; // C
var COL_PLAY_URL  = 4; // D
var COL_IMAGES    = 5; // E
var COL_CONTACT   = 6; // F
var COL_STATUS    = 7; // G

/**
 * ฟังก์ชันหลักสำหรับ Installable Trigger (Event type: On edit)
 */
function onSheetEdit(e) {
  if (!e || !e.range) return;

  var sheet = e.range.getSheet();
  var row = e.range.getRow();
  var col = e.range.getColumn();

  // ทำงานเฉพาะเมื่อแก้คอลัมน์ G (Status) และไม่ใช่แถวหัวตาราง (แถว 1)
  if (col !== COL_STATUS || row <= 1) return;

  var statusRaw = String(e.range.getValue() || "").trim();
  var statusLower = statusRaw.toLowerCase();

  if (
    statusLower !== "approved" &&
    statusLower !== "rejected" &&
    statusLower !== "pending"
  ) {
    return;
  }

  if (
    !SUPABASE_SERVICE_ROLE_KEY ||
    SUPABASE_SERVICE_ROLE_KEY === "YOUR_SUPABASE_SERVICE_ROLE_KEY_HERE"
  ) {
    SpreadsheetApp.getActiveSpreadsheet().toast(
      "กรุณาใส่ SUPABASE_SERVICE_ROLE_KEY ใน Apps Script ก่อนใช้งาน",
      "SIAM Sync Error",
      6
    );
    return;
  }

  // อ่านข้อมูลทั้งแถว (คอลัมน์ A ถึง G)
  var rowValues = sheet.getRange(row, 1, 1, COL_STATUS).getValues()[0];
  var titleAndDev = String(rowValues[COL_TITLE_DEV - 1] || "").trim();
  var description = String(rowValues[COL_DESC - 1] || "").trim();
  var playUrlRaw  = String(rowValues[COL_PLAY_URL - 1] || "").trim();
  var imagesRaw   = String(rowValues[COL_IMAGES - 1] || "").trim();
  var contactInfo = String(rowValues[COL_CONTACT - 1] || "").trim();

  var sheetRowKey = "sheet_" + sheet.getSheetId() + "_row_" + row;

  // หากเปลี่ยนจาก Approved เป็น Pending / Rejected ให้ซ่อนเกมออกจากหน้าเว็บทันที
  if (statusLower !== "approved") {
    updateGameStatusInSupabase(sheetRowKey, statusLower);
    return;
  }

  if (!titleAndDev) {
    SpreadsheetApp.getActiveSpreadsheet().toast(
      "แถวที่ " + row + " ยังไม่มีชื่อเกมในคอลัมน์ B",
      "SIAM Sync",
      5
    );
    return;
  }

  // แยก "ชื่อเกม / ชื่อสตูดิโอ" จากคอลัมน์ B
  var parsedTitleDev = splitTitleAndDeveloper(titleAndDev);
  var playUrl = extractFirstUrl(playUrlRaw);
  var imageUrls = extractImageUrls(imagesRaw);
  var coverImageUrl = imageUrls.length > 0 ? imageUrls[0] : "";
  var screenshotUrls = imageUrls.length > 1 ? imageUrls.slice(1) : [];

  var slug = buildSafeSlug(parsedTitleDev.title, row);
  var tagline =
    description.length > 140
      ? description.slice(0, 137) + "..."
      : description || "เกมอินดี้ฝีมือคนไทย เล่นฟรีบนเบราว์เซอร์ผ่านพอร์ทัล SIAM";

  // ตรวจคำสำคัญเบื้องต้นจากลักษณะเกม (คอลัมน์ C)
  var descLower = description.toLowerCase();
  var isAiAssisted =
    descLower.indexOf("ai") !== -1 || descLower.indexOf("เอไอ") !== -1;
  var hasInGamePurchases =
    descLower.indexOf("in-game") !== -1 ||
    descLower.indexOf("iap") !== -1 ||
    descLower.indexOf("เติมเงิน") !== -1 ||
    descLower.indexOf("สกิน") !== -1 ||
    descLower.indexOf("ซื้อขายในเกม") !== -1;

  var badges = ["THAI DEV", "WebGL", "NEW"];
  if (isAiAssisted) badges.push("AI-ASSISTED");

  var categories = ["WebGL Demo", "Free"];
  if (descLower.indexOf("action") !== -1 || descLower.indexOf("แอคชัน") !== -1 || descLower.indexOf("แอ็กชัน") !== -1) {
    categories.push("Action");
  }
  if (descLower.indexOf("fantasy") !== -1 || descLower.indexOf("แฟนตาซี") !== -1 || descLower.indexOf("horror") !== -1 || descLower.indexOf("สยองขวัญ") !== -1) {
    categories.push("Dark Fantasy");
  }
  if (isAiAssisted) {
    categories.push("AI-Assisted");
  }

  var payload = {
    sheet_row_key: sheetRowKey,
    slug: slug,
    title: parsedTitleDev.title,
    thai_title: parsedTitleDev.title,
    developer: parsedTitleDev.developer,
    tagline: tagline,
    description: description,
    play_url: playUrl,
    webgl_demo_url: playUrl,
    cover_image_url: coverImageUrl,
    cover_image: coverImageUrl,
    banner_image: coverImageUrl,
    screenshot_urls: screenshotUrls,
    contact_info: contactInfo,
    status: "approved",
    has_webgl_demo: true,
    has_in_game_purchases: hasInGamePurchases,
    is_ai_assisted: isAiAssisted,
    platforms: ["WebGL"],
    categories: categories,
    badges: badges,
    price_thb: 0
  };

  // Upsert เข้า public.games โดยใช้ sheet_row_key ป้องกันการสร้างแถวซ้ำถ้าแก้แล้วกด Approved ใหม่
  var endpoint =
    SUPABASE_URL.replace(/\/+$/, "") +
    "/rest/v1/games?on_conflict=sheet_row_key";

  var options = {
    method: "post",
    contentType: "application/json",
    headers: {
      apikey: SUPABASE_SERVICE_ROLE_KEY,
      Authorization: "Bearer " + SUPABASE_SERVICE_ROLE_KEY,
      Prefer: "resolution=merge-duplicates,return=representation"
    },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  var response = UrlFetchApp.fetch(endpoint, options);
  var code = response.getResponseCode();
  var body = response.getContentText();

  if (code >= 200 && code < 300) {
    Logger.log("SIAM Sync OK (" + code + "): " + body);
    SpreadsheetApp.getActiveSpreadsheet().toast(
      'เผยแพร่ "' + parsedTitleDev.title + '" ขึ้น SIAM เรียบร้อยแล้ว!',
      "SIAM Sync สำเร็จ",
      5
    );
  } else {
    Logger.log("SIAM Sync Failed (" + code + "): " + body);
    SpreadsheetApp.getActiveSpreadsheet().toast(
      "ส่งข้อมูลไม่สำเร็จ (HTTP " + code + ") — ดูรายละเอียดที่ Apps Script Executions",
      "SIAM Sync Error",
      7
    );
  }
}

/**
 * อัปเดตสถานะเป็น pending / rejected เมื่อเปลี่ยน dropdown ในคอลัมน์ G
 */
function updateGameStatusInSupabase(sheetRowKey, nextStatus) {
  var endpoint =
    SUPABASE_URL.replace(/\/+$/, "") +
    "/rest/v1/games?sheet_row_key=eq." +
    encodeURIComponent(sheetRowKey);

  var options = {
    method: "patch",
    contentType: "application/json",
    headers: {
      apikey: SUPABASE_SERVICE_ROLE_KEY,
      Authorization: "Bearer " + SUPABASE_SERVICE_ROLE_KEY
    },
    payload: JSON.stringify({ status: nextStatus }),
    muteHttpExceptions: true
  };

  var response = UrlFetchApp.fetch(endpoint, options);
  var code = response.getResponseCode();
  if (code >= 200 && code < 300) {
    SpreadsheetApp.getActiveSpreadsheet().toast(
      "อัปเดตสถานะบน SIAM เป็น " + nextStatus + " แล้ว",
      "SIAM Sync",
      4
    );
  }
}

/**
 * แยกชื่อเกมกับชื่อสตูดิโอจากข้อความรูปแบบ "ชื่อเกม / ชื่อสตูดิโอ" หรือ "ชื่อเกม - ชื่อสตูดิโอ"
 */
function splitTitleAndDeveloper(raw) {
  var parts = raw.split(/\s*(?:\/|\||–|—|-)\s*/);
  if (parts.length >= 2 && parts[0] && parts[1]) {
    return {
      title: parts[0].trim(),
      developer: parts.slice(1).join(" ").trim()
    };
  }
  return {
    title: raw.trim(),
    developer: "Thai Indie Dev"
  };
}

/**
 * ดึง URL แรกที่ขึ้นต้นด้วย http/https จากข้อความ
 */
function extractFirstUrl(raw) {
  var match = raw.match(/https?:\/\/[^\s,]+/i);
  return match ? match[0].trim() : "";
}

/**
 * ดึงลิงก์ภาพทั้งหมดจากคอลัมน์ E และแปลงลิงก์ Google Drive เป็น Direct Image URL อัตโนมัติ
 */
function extractImageUrls(raw) {
  var matches = raw.match(/https?:\/\/[^\s,]+/gi) || [];
  return matches.map(function (url) {
    var clean = url.trim();
    // แปลง https://drive.google.com/file/d/<ID>/view -> https://lh3.googleusercontent.com/d/<ID>
    var driveMatch = clean.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (driveMatch && driveMatch[1]) {
      return "https://lh3.googleusercontent.com/d/" + driveMatch[1];
    }
    var openMatch = clean.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/);
    if (openMatch && openMatch[1]) {
      return "https://lh3.googleusercontent.com/d/" + openMatch[1];
    }
    return clean;
  });
}

/**
 * สร้าง URL-safe slug จากชื่อเกม + เลขแถว (รองรับชื่อเกมภาษาไทยล้วน)
 */
function buildSafeSlug(title, row) {
  var ascii = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (ascii.length >= 3) {
    return ascii + "-" + row;
  }
  return "siam-game-" + row;
}
