// Checks that one user can't read or change another user's data, using direct
// API requests that skip the app. Needs the local database: npm run test:rls
import assert from "node:assert/strict";
import { before, test } from "node:test";

import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
assert.ok(url && key, "Set the two Supabase values in .env.local first (see the README).");
// These tests create accounts, so they must never run against the live database.
assert.ok(
  ["127.0.0.1", "localhost"].includes(new URL(url).hostname),
  "These tests only run against a local Supabase.",
);

const DENIED = "42501"; // Postgres: permission denied, or a row-level security violation
const TOO_LONG = "23514"; // Postgres: check constraint violation

const newClient = () => createClient(url, key, { auth: { persistSession: false } });

async function newUser(name) {
  const db = newClient();
  const email = `${name}-${crypto.randomUUID()}@example.test`;
  const { data, error } = await db.auth.signUp({ email, password: crypto.randomUUID() });
  assert.equal(error, null);
  return { db, id: data.user.id };
}

async function addRow(user, table, row) {
  const { data, error } = await user.db.from(table).insert(row).select().single();
  assert.equal(error, null);
  return data;
}

let alice, bob, list, item;

before(async () => {
  alice = await newUser("alice");
  bob = await newUser("bob");
  list = await addRow(alice, "lists", { name: "Alice's list" });
  item = await addRow(alice, "items", { list_id: list.id, text: "Alice's item" });
});

/** Alice's rows must be exactly as she left them. */
async function assertAliceUnchanged() {
  assert.deepEqual((await alice.db.from("lists").select()).data, [list]);
  assert.deepEqual((await alice.db.from("items").select()).data, [item]);
}

test("a user can create, read, change and delete their own data", async () => {
  const carol = await newUser("carol");
  const own = await addRow(carol, "lists", { name: "Mine" });
  const todo = await addRow(carol, "items", { list_id: own.id, text: "Milk" });

  const renamed = await carol.db.from("lists").update({ name: "Food" }).eq("id", own.id).select();
  assert.equal(renamed.data[0].name, "Food");
  const ticked = await carol.db.from("items").update({ done: true }).eq("id", todo.id).select();
  assert.equal(ticked.data[0].done, true);

  assert.equal((await carol.db.from("lists").delete().eq("id", own.id)).error, null);
  assert.deepEqual((await carol.db.from("items").select()).data, []);
});

test("bob can't read alice's data", async () => {
  assert.deepEqual((await bob.db.from("lists").select().eq("id", list.id)).data, []);
  assert.deepEqual((await bob.db.from("items").select().eq("list_id", list.id)).data, []);
});

test("bob can't edit or delete alice's data", async () => {
  await bob.db.from("lists").update({ name: "changed" }).eq("id", list.id);
  await bob.db.from("items").update({ text: "changed", done: true }).eq("id", item.id);
  await bob.db.from("items").delete().eq("id", item.id);
  await bob.db.from("lists").delete().eq("id", list.id);
  await assertAliceUnchanged();
});

test("bob can't add to alice's list or create rows in her name", async () => {
  const toHerList = await bob.db.from("items").insert({ list_id: list.id, text: "spam" });
  assert.equal(toHerList.error?.code, DENIED);
  const asAlice = await bob.db.from("lists").insert({ name: "fake", user_id: alice.id });
  assert.equal(asAlice.error?.code, DENIED);
  await assertAliceUnchanged();
});

test("owners, ids and an item's list can't be changed", async () => {
  const bobList = await addRow(bob, "lists", { name: "Bob's list" });
  const bobItem = await addRow(bob, "items", { list_id: bobList.id, text: "Bob's item" });

  const attempts = [
    ["lists", bobList.id, { user_id: alice.id }],
    ["lists", bobList.id, { id: crypto.randomUUID() }],
    ["items", bobItem.id, { user_id: alice.id }],
    ["items", bobItem.id, { id: crypto.randomUUID() }],
    ["items", bobItem.id, { list_id: list.id }],
    ["lists", list.id, { user_id: bob.id }],
    ["items", item.id, { user_id: bob.id }],
  ];
  for (const [table, id, change] of attempts) {
    const { error } = await bob.db.from(table).update(change).eq("id", id);
    assert.equal(error?.code, DENIED, `${table} ${Object.keys(change)} should be fixed`);
  }
  await assertAliceUnchanged();
});

test("signed-out visitors have no access", async () => {
  const visitor = newClient();
  for (const [table, row, id] of [
    ["lists", { name: "x" }, list.id],
    ["items", { list_id: list.id, text: "x" }, item.id],
  ]) {
    const change = table === "lists" ? { name: "x" } : { text: "x" };
    assert.equal((await visitor.from(table).select()).error?.code, DENIED);
    assert.equal((await visitor.from(table).insert(row)).error?.code, DENIED);
    assert.equal((await visitor.from(table).update(change).eq("id", id)).error?.code, DENIED);
    assert.equal((await visitor.from(table).delete().eq("id", id)).error?.code, DENIED);
  }
  await assertAliceUnchanged();
});

test("long names and item text are refused", async () => {
  const own = await addRow(bob, "lists", { name: "n".repeat(100) });
  await addRow(bob, "items", { list_id: own.id, text: "t".repeat(500) });

  const name = await bob.db.from("lists").insert({ name: "n".repeat(101) });
  assert.equal(name.error?.code, TOO_LONG);
  const text = await bob.db.from("items").insert({ list_id: own.id, text: "t".repeat(501) });
  assert.equal(text.error?.code, TOO_LONG);
});
