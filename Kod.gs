const HASLO = 'ZMIEN-NA-DLUGIE-HASLO';

function doPost(e) {
  const out = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  const lock = LockService.getScriptLock();
  try {
    const b = JSON.parse(e.postData.contents);
    if (HASLO.startsWith('ZMIEN') || b.key !== HASLO) return out({error: 'złe lub nieustawione hasło'});
    lock.waitLock(20000);
    const it = DriveApp.getFoldersByName('KartyTerenu-baza');
    const dir = it.hasNext() ? it.next() : DriveApp.createFolder('KartyTerenu-baza');
    const find = id => { const f = dir.getFilesByName(id + '.json'); return f.hasNext() ? f.next() : null; };
    if (b.action === 'list') {
      const files = dir.getFiles(), items = [];
      while (files.hasNext()) { const f = files.next(); items.push({id: f.getName().replace('.json', ''), upd: Number(f.getDescription())}); }
      return out({items});
    }
    if (b.action === 'get') return out({card: JSON.parse(find(b.id).getBlob().getDataAsString())});
    if (b.action === 'put') {
      const c = b.card;
      let f = find(c.id);
      if (!f) f = dir.createFile(c.id + '.json', JSON.stringify(c));
      else if ((c.upd || 0) > Number(f.getDescription())) f.setContent(JSON.stringify(c));
      else return out({ok: true});
      f.setDescription(String(c.upd || 0));
      return out({ok: true});
    }
    return out({error: 'nieznana operacja'});
  } catch (err) {
    return out({error: String(err)});
  } finally {
    lock.releaseLock();
  }
}
