// Скрипт для таблицы со словами: дописывает новые слова из приложения «Слова».
// 1. Придумайте свой секрет и впишите его ниже вместо текста в кавычках.
// 2. Этот же секрет вставьте в настройки приложения.
const SECRET = 'впишите-сюда-свой-секрет';
const SHEET_NAME = 'WORDS'; // имя листа со словами; если такого нет, берётся первый лист

// Колонки: A English | B Russian | C German | D Example (EN) | E Beispiel (DE)
//          F своя картинка | G Пример (RU) | H Definition (EN) | I Значение (RU)
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    if (data.secret !== SECRET) return reply({ ok: false, error: 'secret' });
    if (data.ping) return reply({ ok: true, ping: true }); // кнопка «Проверить связь»

    const english = String(data.english || '').trim();
    if (!english) return reply({ ok: false, error: 'empty' });

    const book = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = book.getSheetByName(SHEET_NAME) || book.getSheets()[0];

    // такое слово уже есть — второй раз не добавляем
    const last = sheet.getLastRow();
    if (last >= 2) {
      const existing = sheet.getRange(2, 1, last - 1, 1).getValues()
        .map(row => String(row[0]).trim().toLowerCase());
      if (existing.includes(english.toLowerCase())) return reply({ ok: true, duplicate: true });
    }

    sheet.appendRow([
      english,
      String(data.russian || ''),
      String(data.german || ''),
      String(data.exampleEN || ''),
      String(data.exampleDE || ''),
      '',                               // F — своя картинка, заполняется вручную
      String(data.exampleRU || ''),
      String(data.defEN || ''),
      String(data.defRU || ''),
    ]);
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  }
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
