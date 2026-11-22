const { test } = require('node:test');
const assert = require('node:assert');
const { parselKapsami } = require('../services/kapsam');

test('her rol yalnızca kendi kapsamını görür', () => {
    assert.strictEqual(parselKapsami({ rol: 'admin' }).sql, '1=1');
    assert.deepStrictEqual(parselKapsami({ rol: 'mudurluk', sehir_id: 42 }), { sql: 'p.sehir_id = ?', params: [42], etiket: 'İl' });
    assert.deepStrictEqual(parselKapsami({ rol: 'mudurluk', bolge_no: 4 }).params, [4]);
    assert.strictEqual(parselKapsami({ rol: 'mudurluk' }).sql, '1=1');
    assert.deepStrictEqual(parselKapsami({ rol: 'kooperatif', kooperatif_id: 7 }).params, [7]);
    assert.deepStrictEqual(parselKapsami({ rol: 'muhendis', id: 5 }).params, [5]);
    assert.deepStrictEqual(parselKapsami({ rol: 'ciftci', id: 9 }), { sql: 'p.kullanici_id = ?', params: [9], etiket: 'Tarlalarım' });
});

test('bilinmeyen rol ve oturumsuz kullanıcı hiçbir şey göremez', () => {
    assert.strictEqual(parselKapsami({ rol: 'hacker' }).sql, '1=0');
    assert.strictEqual(parselKapsami(null).sql, '1=0');
    assert.deepStrictEqual(parselKapsami({ rol: 'kooperatif' }).params, [-1]); // kooperatifi atanmamış yönetici
});
