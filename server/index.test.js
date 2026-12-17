const test = require('node:test');
const assert = require('node:assert/strict');
const { DatabaseSync } = require('node:sqlite');
const { once } = require('node:events');
const { createApp } = require('./index');

test('version, login and private messages', async t => {
  const db = new DatabaseSync(':memory:');
  db.exec(`
    CREATE TABLE users(id TEXT, username TEXT, password TEXT);
    INSERT INTO users VALUES ('1', 'alice', 'demo');
    CREATE TABLE messages(user_id TEXT, title TEXT);
    INSERT INTO messages VALUES ('1','first'), ('2','second');
  `);
  const server = createApp(db).listen(0, '127.0.0.1');
  t.after(() => { server.close(); db.close(); });
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port;
  const login = password => fetch(base + '/login', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({username: 'alice', password}),
  });

  assert.equal((await fetch(base + '/check-updates?versionFile=v1')).status, 200);
  assert.equal((await fetch(base + '/check-updates?versionFile=unknown')).status, 400);
  assert.equal((await login('wrong')).status, 401);
  assert.equal((await fetch(base + '/messages?userId=1')).status, 401);
  const user = await (await login('demo')).json();
  assert.ok(user.token);
  assert.equal(user.password, undefined);
  const response = await fetch(base + '/messages?userId=2', {
    headers: {Authorization: 'Bearer ' + user.token},
  });
  assert.deepEqual(await response.json(), [{user_id: '1', title: 'first'}]);
});
