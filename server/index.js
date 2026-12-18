import express from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, "data.json");
const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

const seed = {
  groups: [
    {
      id: "g-trip",
      name: "Goa getaway",
      description: "Weekend by the sea",
      currency: "INR",
      members: [
        { id: "m-ava", name: "Ava", email: "ava@example.com", color: "#7568e8" },
        { id: "m-noah", name: "Noah", email: "noah@example.com", color: "#e99b55" },
        { id: "m-mia", name: "Mia", email: "mia@example.com", color: "#3ba991" },
        { id: "m-you", name: "You", email: "you@example.com", color: "#df7095" }
      ],
      expenses: [
        { id: "e-1", title: "Villa booking", amount: 8400, paidBy: "m-ava", splitBetween: ["m-ava","m-noah","m-mia","m-you"], category: "Stay", date: "2025-02-14", note: "Two nights" },
        { id: "e-2", title: "Dinner at Fisherman's", amount: 2600, paidBy: "m-noah", splitBetween: ["m-ava","m-noah","m-mia","m-you"], category: "Food", date: "2025-02-14", note: "" },
        { id: "e-3", title: "Airport cabs", amount: 1200, paidBy: "m-you", splitBetween: ["m-ava","m-noah","m-you"], category: "Transport", date: "2025-02-15", note: "" },
        { id: "e-4", title: "Beach shack lunch", amount: 1650, paidBy: "m-mia", splitBetween: ["m-ava","m-mia","m-you"], category: "Food", date: "2025-02-15", note: "" }
      ],
      settlements: []
    }
  ]
};

function readStore() {
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2));
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}
function writeStore(data) { fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2)); }
function findGroup(data, id) { return data.groups.find(g => g.id === id); }
function notFound(res) { return res.status(404).json({ error: "Group not found" }); }

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.get("/api/groups", (_req, res) => res.json(readStore().groups));
app.post("/api/groups", (req, res) => {
  const { name, description = "", currency = "INR", members = [] } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: "Group name is required" });
  const group = {
    id: randomUUID(), name: name.trim(), description, currency,
    members: members.filter(m => m.name?.trim()).map(m => ({ id: randomUUID(), name: m.name.trim(), email: m.email || "", color: m.color || "#7568e8" })),
    expenses: [], settlements: []
  };
  const data = readStore(); data.groups.unshift(group); writeStore(data);
  res.status(201).json(group);
});
app.get("/api/groups/:id", (req, res) => {
  const group = findGroup(readStore(), req.params.id);
  return group ? res.json(group) : notFound(res);
});
app.post("/api/groups/:id/members", (req, res) => {
  const data = readStore(), group = findGroup(data, req.params.id);
  if (!group) return notFound(res);
  if (!req.body.name?.trim()) return res.status(400).json({ error: "Member name is required" });
  const member = { id: randomUUID(), name: req.body.name.trim(), email: req.body.email || "", color: req.body.color || "#7568e8" };
  group.members.push(member); writeStore(data); res.status(201).json(member);
});
app.post("/api/groups/:id/expenses", (req, res) => {
  const data = readStore(), group = findGroup(data, req.params.id);
  if (!group) return notFound(res);
  const { title, amount, paidBy, splitBetween, category = "Other", date, note = "" } = req.body;
  const value = Number(amount);
  if (!title?.trim() || !Number.isFinite(value) || value <= 0) return res.status(400).json({ error: "Enter a title and a valid amount" });
  if (!group.members.some(m => m.id === paidBy)) return res.status(400).json({ error: "Choose a valid payer" });
  const participants = [...new Set((splitBetween || []).filter(id => group.members.some(m => m.id === id)))];
  if (!participants.length) return res.status(400).json({ error: "Choose at least one participant" });
  const expense = { id: randomUUID(), title: title.trim(), amount: value, paidBy, splitBetween: participants, category, date: date || new Date().toISOString().slice(0,10), note };
  group.expenses.unshift(expense); writeStore(data); res.status(201).json(expense);
});
app.delete("/api/groups/:id/expenses/:expenseId", (req, res) => {
  const data = readStore(), group = findGroup(data, req.params.id);
  if (!group) return notFound(res);
  const before = group.expenses.length;
  group.expenses = group.expenses.filter(e => e.id !== req.params.expenseId);
  if (before === group.expenses.length) return res.status(404).json({ error: "Expense not found" });
  writeStore(data); res.json({ success: true });
});
app.post("/api/groups/:id/settlements", (req, res) => {
  const data = readStore(), group = findGroup(data, req.params.id);
  if (!group) return notFound(res);
  const { from, to, amount } = req.body;
  const value = Number(amount);
  if (from === to || !group.members.some(m => m.id === from) || !group.members.some(m => m.id === to) || !Number.isFinite(value) || value <= 0)
    return res.status(400).json({ error: "Enter a valid settlement" });
  const settlement = { id: randomUUID(), from, to, amount: value, date: new Date().toISOString().slice(0,10) };
  group.settlements.push(settlement); writeStore(data); res.status(201).json(settlement);
});
app.delete("/api/groups/:id", (req, res) => {
  const data = readStore(); data.groups = data.groups.filter(g => g.id !== req.params.id);
  writeStore(data); res.json({ success: true });
});

app.listen(PORT, () => console.log(`Expense Splitter API running on http://localhost:${PORT}`));
