import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const archive = JSON.parse(await readFile(new URL('../data/formations.json', import.meta.url),'utf8'));
assert.equal(archive.schemaVersion,1);
assert.ok(archive.releases.length);
const ids = new Set();
let songCount = 0;
for (const release of archive.releases) {
  assert.ok(release.id && release.title && release.label && /^\d{4}-\d{2}-\d{2}$/.test(release.date), `Invalid release: ${release.id}`);
  assert.equal(new Date(release.date).toISOString().slice(0,10), release.date);
  assert.ok(!ids.has(release.id),`Duplicate release ${release.id}`);ids.add(release.id);
  assert.ok(release.songs.length);
  for (const song of release.songs) {
    assert.ok(song.id && song.title && !ids.has(song.id),`Duplicate or missing song ID ${song.id}`);ids.add(song.id);
    assert.ok(song.rows.length,`No rows for ${song.id}`);
    const names = song.rows.flatMap(row => row.members);
    assert.equal(new Set(names).size,names.length,`Duplicate member in ${song.id}`);
    song.rows.forEach(row => {
      assert.ok(row.label && row.members.length);
      row.members.forEach(name => assert.ok(typeof name === 'string' && name.trim() === name && name.length > 0));
    });
    songCount++;
  }
}
const latest = archive.releases.find(release => release.id === '19th-single');
assert.equal(latest.songs[0].title,'アーカイブ');
assert.deepEqual(latest.songs[0].rows.map(row => row.members.length),[6,5,3]);
assert.deepEqual(latest.songs[0].rows.at(-1).members,['松尾桜','大野愛実','小坂菜緒']);
assert.ok(!JSON.stringify(archive).includes('background-image'));
console.log(`Validated ${archive.releases.length} releases and ${songCount} formation groups. No duplicate members or IDs.`);
