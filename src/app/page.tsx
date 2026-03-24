"use client";

import { useState, useEffect } from "react";
import {
  BellIcon, HomeIcon, BarChartIcon, CardListIcon, UserIcon,
  ChevronRightIcon, ArrowUpTrendIcon, ArrowDownTrendIcon,
  MastercardLogo, PlusIcon, XIcon, CheckIcon,
  EditIcon, LogoutIcon, ShieldIcon, BellSettingsIcon,
} from "./components/Icons";

// ─── cn helper — collapses whitespace so SSR & client match ──────────────────
function cn(...args: Array<string | false | null | undefined>): string {
  return args.filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
}

// ─── Types ────────────────────────────────────────────────────────────────────
type Tab = "home" | "statistics" | "cards" | "profile";
type CardData = { id: number; bg: string; amount: number; type: "mastercard" | "visa"; label: string };
type Transaction = { id: number; name: string; amount: number; date: string; icon: string; color: string };

// ─── Static data ──────────────────────────────────────────────────────────────
const CARDS: CardData[] = [
  { id: 1, bg: "#1a1a2e", amount: 2200, type: "mastercard", label: "•••• 4582" },
  { id: 2, bg: "linear-gradient(135deg,#4F6BF4 0%,#3B56E0 100%)", amount: 4050, type: "visa", label: "•••• 7731" },
  { id: 3, bg: "linear-gradient(135deg,#9B6FE4 0%,#7C4FD4 100%)", amount: 1600, type: "visa", label: "•••• 2210" },
];

const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: 1, name: "Apple Store",    amount: -120, date: "Today, 10:30",     icon: "🍎", color: "#f3f4f6" },
  { id: 2, name: "Salary",         amount: 3200, date: "Yesterday, 09:00", icon: "💼", color: "#dcfce7" },
  { id: 3, name: "Netflix",        amount: -15,  date: "Mar 18, 20:15",    icon: "📺", color: "#fef3c7" },
  { id: 4, name: "Gym membership", amount: -45,  date: "Mar 17, 08:00",    icon: "💪", color: "#ede9fe" },
  { id: 5, name: "Transfer in",    amount: 500,  date: "Mar 16, 14:22",    icon: "💸", color: "#dcfce7" },
  { id: 6, name: "Supermarket",    amount: -89,  date: "Mar 15, 17:05",    icon: "🛒", color: "#fef3c7" },
];

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const INCOME_DATA = [2800,3100,2600,3400,3800,3200,2900,3600,3100,3500,2800,3200];
const SPEND_DATA  = [3100,2800,3500,2900,3200,4160,3800,2700,3400,2600,3100,3700];

const NOTIFICATIONS = [
  { id: 1, title: "Payment received",     body: "$ 3,200 salary credited",  time: "2m ago",    read: false, icon: "💰" },
  { id: 2, title: "Goal achieved!",       body: "New Car goal is 80% done", time: "1h ago",    read: false, icon: "🎯" },
  { id: 3, title: "Subscription renewed", body: "Netflix — $15 charged",    time: "3h ago",    read: true,  icon: "📺" },
  { id: 4, title: "Security alert",       body: "New login from Chrome",    time: "Yesterday", read: true,  icon: "🔒" },
];

function fmt(n: number) {
  return n.toLocaleString("en-US");
}

// ─── Bank Card ────────────────────────────────────────────────────────────────
function BankCard({ card, selected, onClick, size = "md" }: {
  card: CardData; selected?: boolean; onClick?: () => void; size?: "sm" | "md" | "lg";
}) {
  const dims = size === "lg" ? "w-full h-44" : size === "sm" ? "w-32 h-20" : "w-36 h-[88px]";
  return (
    <div
      onClick={onClick}
      className={cn("relative flex-shrink-0 rounded-2xl overflow-hidden cursor-pointer transition-transform duration-150 hover:scale-[1.03] active:scale-95", dims, selected ? "ring-2 ring-blue-400 ring-offset-2" : "")}
      style={{ background: card.bg }}
    >
      <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-white opacity-10" />
      <div className="absolute -bottom-6 -left-6 w-20 h-20 rounded-full bg-white opacity-10" />
      <div className="absolute top-3 right-3">
        {card.type === "mastercard"
          ? <MastercardLogo />
          : <span className="text-white font-extrabold text-lg italic tracking-tight">VISA</span>}
      </div>
      {size === "lg" && (
        <div className="absolute top-4 left-4">
          <p className="text-white/60 text-xs mb-0.5">Card Number</p>
          <p className="text-white text-sm font-medium tracking-widest">{card.label}</p>
        </div>
      )}
      <div className="absolute bottom-3 left-4">
        <p className="text-white/60 text-[10px]">{size !== "lg" ? card.label : "Balance"}</p>
        <span className="text-white text-sm font-bold">$ {fmt(card.amount)}</span>
      </div>
    </div>
  );
}

// ─── Add Card Button ──────────────────────────────────────────────────────────
function AddCardBtn({ onClick }: { onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      style={{ width: 88, height: 88 }}
      className="flex-shrink-0 rounded-2xl border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 active:scale-95 transition-all duration-150"
    >
      <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
        <PlusIcon size={20} color="#aaa" />
      </div>
    </div>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ label, amount, percent, positive, iconBg, icon, onClick }: {
  label: string; amount: string; percent: string; positive: boolean;
  iconBg: string; icon: string; onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className="flex-1 bg-white rounded-2xl p-4 shadow-sm cursor-pointer hover:shadow-md hover:-translate-y-0.5 active:scale-[0.97] transition-all duration-150"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg" style={{ background: iconBg }}>
          {icon}
        </div>
        <span className={cn("text-xs font-bold flex items-center gap-1", positive ? "text-green-500" : "text-red-400")}>
          {positive ? <ArrowUpTrendIcon /> : <ArrowDownTrendIcon />}
          {percent}
        </span>
      </div>
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <div className="flex items-center justify-between">
        <span className="text-base font-bold text-gray-900">{amount}</span>
        <ChevronRightIcon />
      </div>
    </div>
  );
}

// ─── Goal Item ────────────────────────────────────────────────────────────────
function GoalItem({ icon, iconBg, title, current, target, percent, onClick }: {
  icon: string; iconBg: string; title: string;
  current: string; target: string; percent: number; onClick?: () => void;
}) {
  const [animated, setAnimated] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), 100);
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-2xl p-4 shadow-sm cursor-pointer hover:shadow-md hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-150"
    >
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 text-2xl" style={{ background: iconBg }}>
          {icon}
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <span className="font-bold text-gray-900 text-[15px]">{title}</span>
            <span className="text-green-500 font-bold text-sm">{percent}%</span>
          </div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400 text-xs">{current}</span>
            <span className="text-gray-400 text-xs">{target}</span>
          </div>
          <div className="w-full h-2 rounded-full bg-gray-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-green-400 transition-all duration-700 ease-out"
              style={{ width: animated ? `${percent}%` : "0%" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Transaction Row ──────────────────────────────────────────────────────────
function TxRow({ tx, onClick }: { tx: Transaction; onClick?: () => void }) {
  return (
    <div
      onClick={onClick}
      className="flex items-center gap-3 py-3 px-1 rounded-xl cursor-pointer hover:bg-gray-50 active:bg-gray-100 transition-colors duration-100"
    >
      <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0" style={{ background: tx.color }}>
        {tx.icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-gray-900 text-sm truncate">{tx.name}</p>
        <p className="text-xs text-gray-400">{tx.date}</p>
      </div>
      <span className={cn("font-bold text-sm", tx.amount > 0 ? "text-green-500" : "text-gray-900")}>
        {tx.amount > 0 ? "+" : ""}$ {fmt(Math.abs(tx.amount))}
      </span>
    </div>
  );
}

// ─── Notification Panel ───────────────────────────────────────────────────────
function NotificationPanel({ items, onClose }: { items: typeof NOTIFICATIONS; onClose: () => void }) {
  return (
    <div className="absolute inset-0 z-50 flex flex-col" style={{ background: "rgba(0,0,0,0.35)" }} onClick={onClose}>
      <div className="animate-slideUp mt-auto bg-white rounded-t-3xl p-5 max-h-[75vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-gray-900 text-lg">Notifications</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 active:scale-90 transition-all">
            <XIcon />
          </button>
        </div>
        <div className="flex flex-col gap-2">
          {items.map(n => (
            <div key={n.id} className={cn("flex items-start gap-3 p-3 rounded-2xl transition-colors hover:bg-gray-50 cursor-pointer", !n.read ? "bg-blue-50" : "")}>
              <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-lg flex-shrink-0">
                {n.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-gray-900 text-sm">{n.title}</p>
                  {!n.read && <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />}
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{n.body}</p>
                <p className="text-xs text-gray-400 mt-0.5">{n.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Add Transaction Modal ────────────────────────────────────────────────────
function AddModal({ onClose, onAdd }: { onClose: () => void; onAdd: (tx: Transaction) => void }) {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<"income" | "expense">("expense");
  const [done, setDone] = useState(false);
  const [selectedCat, setSelectedCat] = useState(0);

  const categories = [
    { label: "Food",          icon: "🛒", color: "#fef3c7" },
    { label: "Transport",     icon: "🚗", color: "#dbeafe" },
    { label: "Shopping",      icon: "🛍️", color: "#fce7f3" },
    { label: "Health",        icon: "💊", color: "#dcfce7" },
    { label: "Entertainment", icon: "🎬", color: "#ede9fe" },
    { label: "Other",         icon: "💡", color: "#f3f4f6" },
  ];

  function handleSubmit() {
    if (!name.trim() || !amount) return;
    const tx: Transaction = {
      id: Date.now(),
      name: name.trim(),
      amount: type === "income" ? Math.abs(Number(amount)) : -Math.abs(Number(amount)),
      date: "Just now",
      icon: categories[selectedCat].icon,
      color: categories[selectedCat].color,
    };
    onAdd(tx);
    setDone(true);
    setTimeout(onClose, 900);
  }

  return (
    <div className="absolute inset-0 z-50" style={{ background: "rgba(0,0,0,0.4)" }} onClick={onClose}>
      <div className="animate-slideUp absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl p-5" onClick={e => e.stopPropagation()}>
        {done ? (
          <div className="flex flex-col items-center py-8 animate-scaleIn">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center text-green-500 mb-3">
              <CheckIcon />
            </div>
            <p className="font-bold text-gray-900 text-lg">Transaction Added!</p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-gray-900 text-lg">Add Transaction</h2>
              <button onClick={onClose} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 active:scale-90 transition-all">
                <XIcon />
              </button>
            </div>

            {/* Type toggle */}
            <div className="flex gap-2 mb-4 bg-gray-100 rounded-xl p-1">
              {(["expense", "income"] as const).map(t => (
                <button key={t} onClick={() => setType(t)}
                  className={cn("flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-150", type === t ? (t === "income" ? "bg-green-500 text-white shadow-sm" : "bg-red-400 text-white shadow-sm") : "text-gray-500")}>
                  {t === "income" ? "💰 Income" : "💸 Expense"}
                </button>
              ))}
            </div>

            {/* Name input */}
            <input
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all mb-3"
              placeholder="Transaction name"
              value={name}
              onChange={e => setName(e.target.value)}
            />

            {/* Amount input */}
            <div className="relative mb-4">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">$</span>
              <input
                type="number"
                className="w-full border border-gray-200 rounded-xl pl-8 pr-4 py-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
                placeholder="0.00"
                value={amount}
                onChange={e => setAmount(e.target.value)}
              />
            </div>

            {/* Category */}
            <p className="text-xs text-gray-400 font-semibold mb-2">CATEGORY</p>
            <div className="grid grid-cols-3 gap-2 mb-5">
              {categories.map((c, i) => (
                <button key={i} onClick={() => setSelectedCat(i)}
                  className={cn("flex flex-col items-center gap-1 p-2 rounded-xl text-xs font-medium transition-all duration-150 active:scale-95", selectedCat === i ? "ring-2 ring-blue-400 bg-blue-50" : "hover:bg-gray-50")}>
                  <span className="text-xl">{c.icon}</span>
                  <span className="text-gray-600">{c.label}</span>
                </button>
              ))}
            </div>

            {/* Submit */}
            <button
              onClick={handleSubmit}
              disabled={!name.trim() || !amount}
              className="w-full py-3.5 rounded-2xl font-bold text-white text-sm bg-blue-500 hover:bg-blue-600 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150 shadow-sm"
            >
              Add Transaction
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Card Detail Modal ────────────────────────────────────────────────────────
function CardDetailModal({ card, onClose }: { card: CardData; onClose: () => void }) {
  return (
    <div className="absolute inset-0 z-50 flex flex-col" style={{ background: "rgba(0,0,0,0.4)" }} onClick={onClose}>
      <div className="animate-slideUp mt-auto bg-white rounded-t-3xl p-5" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-gray-900 text-lg">Card Details</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 active:scale-90 transition-all">
            <XIcon />
          </button>
        </div>
        <BankCard card={card} size="lg" />
        <div className="grid grid-cols-2 gap-3 mt-4 mb-4">
          <div className="bg-gray-50 rounded-2xl p-3">
            <p className="text-xs text-gray-400 mb-1">Income</p>
            <p className="font-bold text-green-500">+$ 3,200</p>
          </div>
          <div className="bg-gray-50 rounded-2xl p-3">
            <p className="text-xs text-gray-400 mb-1">Spendings</p>
            <p className="font-bold text-red-400">-$ 1,580</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button className="flex-1 py-3 rounded-2xl border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 active:scale-[0.97] transition-all">
            Freeze Card
          </button>
          <button className="flex-1 py-3 rounded-2xl bg-blue-500 text-white text-sm font-semibold hover:bg-blue-600 active:scale-[0.97] transition-all shadow-sm">
            Transfer
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Home Tab ─────────────────────────────────────────────────────────────────
function HomeTab({ transactions, onStatClick }: { transactions: Transaction[]; onStatClick: () => void }) {
  return (
    <>
      <div className="mb-6">
        <p className="text-gray-400 text-sm mb-1">Total Balance</p>
        <p className="text-[38px] font-bold text-gray-900 leading-none">$ 10,250</p>
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <span className="font-bold text-gray-900 text-[17px]">Cards</span>
          <button className="text-gray-400 text-sm underline underline-offset-2 hover:text-blue-500 transition-colors">View All</button>
        </div>
        <div className="flex gap-3 overflow-x-auto hide-scrollbar pb-1">
          {CARDS.map(c => <BankCard key={c.id} card={c} />)}
          <AddCardBtn onClick={() => {}} />
        </div>
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <span className="font-bold text-gray-900 text-[17px]">Statistics</span>
        </div>
        <div className="flex gap-3">
          <StatCard label="Income"   amount="+$ 3,200" percent="+10%" positive={true}  iconBg="#dcfce7" icon="📈" onClick={onStatClick} />
          <StatCard label="Spendings" amount="-$ 4,160" percent="-3%"  positive={false} iconBg="#fee2e2" icon="📉" onClick={onStatClick} />
        </div>
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <span className="font-bold text-gray-900 text-[17px]">Goals</span>
          <button className="text-gray-400 text-sm underline underline-offset-2 hover:text-blue-500 transition-colors">View All</button>
        </div>
        <div className="flex flex-col gap-3">
          <GoalItem icon="🚗" iconBg="#FEF3C7" title="New Car"                  current="$ 8,000" target="$ 10,000" percent={80} />
          <GoalItem icon="🎓" iconBg="#EDE9FE" title="Advanced training course" current="$ 300"   target="$ 3,000"  percent={10} />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="font-bold text-gray-900 text-[17px]">Recent Transactions</span>
        </div>
        <div className="bg-white rounded-2xl px-3 py-1 shadow-sm divide-y divide-gray-50">
          {transactions.slice(0, 4).map(tx => <TxRow key={tx.id} tx={tx} />)}
        </div>
      </div>
    </>
  );
}

// ─── Statistics Tab ───────────────────────────────────────────────────────────
function StatisticsTab() {
  const [activeMonth, setActiveMonth] = useState(5);
  const [view, setView] = useState<"income" | "expense">("income");
  const data = view === "income" ? INCOME_DATA : SPEND_DATA;
  const maxVal = Math.max(...data);

  return (
    <>
      <div className="mb-5">
        <p className="text-gray-400 text-sm mb-1">Statistics</p>
        <p className="text-3xl font-bold text-gray-900">Overview</p>
      </div>

      <div className="flex gap-2 mb-5 bg-gray-100 rounded-xl p-1">
        {(["income", "expense"] as const).map(v => (
          <button key={v} onClick={() => setView(v)}
            className={cn("flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-150", view === v ? (v === "income" ? "bg-green-500 text-white shadow-sm" : "bg-red-400 text-white shadow-sm") : "text-gray-500")}>
            {v === "income" ? "📈 Income" : "📉 Expense"}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm mb-5">
        <div className="flex justify-between items-center mb-1">
          <span className="text-gray-400 text-sm">{view === "income" ? "Total Income" : "Total Expense"}</span>
          <span className="text-xs text-gray-400">2025</span>
        </div>
        <p className={cn("text-2xl font-bold", view === "income" ? "text-green-500" : "text-red-400")}>
          {view === "income" ? "+$ 38,200" : "-$ 40,100"}
        </p>
        <p className="text-xs text-gray-400 mt-1">{view === "income" ? "+10% vs last year" : "-3% vs last year"}</p>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm mb-5">
        <div className="flex gap-1.5 mb-2" style={{ height: 144 }}>
          {data.map((val, i) => {
            const heightPct = (val / maxVal) * 100;
            const isActive = i === activeMonth;
            return (
              <div
                key={i}
                onClick={() => setActiveMonth(i)}
                className="flex-1 flex items-end cursor-pointer"
                style={{ height: "100%" }}
              >
                <div
                  className={cn("w-full rounded-t-lg transition-all duration-500", isActive ? (view === "income" ? "bg-green-500" : "bg-red-400") : "bg-gray-100 hover:bg-gray-200")}
                  style={{ height: `${heightPct}%` }}
                />
              </div>
            );
          })}
        </div>
        <div className="flex gap-1.5">
          {MONTHS.map((m, i) => (
            <div key={i} className="flex-1 text-center">
              <span className={cn("text-[8px] font-medium", i === activeMonth ? "text-blue-500" : "text-gray-400")}>{m}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 pt-3 border-t border-gray-100 flex justify-between">
          <div>
            <p className="text-xs text-gray-400">{MONTHS[activeMonth]} 2025</p>
            <p className={cn("font-bold", view === "income" ? "text-green-500" : "text-red-400")}>
              {view === "income" ? "+" : "-"}$ {fmt(data[activeMonth])}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400">vs prev month</p>
            <p className="font-semibold text-gray-700 text-sm">
              {activeMonth > 0 ? `${((data[activeMonth] - data[activeMonth - 1]) / data[activeMonth - 1] * 100).toFixed(1)}%` : "—"}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <p className="font-bold text-gray-900 mb-3">Top Categories</p>
        {[
          { icon: "🛒", name: "Groceries",     amount: 890, pct: 68, color: "#fef3c7" },
          { icon: "🚗", name: "Transport",     amount: 520, pct: 40, color: "#dbeafe" },
          { icon: "🎬", name: "Entertainment", amount: 310, pct: 24, color: "#ede9fe" },
          { icon: "💊", name: "Health",        amount: 210, pct: 16, color: "#dcfce7" },
        ].map((cat, i) => (
          <div key={i} className="flex items-center gap-3 mb-3 last:mb-0">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0" style={{ background: cat.color }}>
              {cat.icon}
            </div>
            <div className="flex-1">
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium text-gray-700">{cat.name}</span>
                <span className="text-sm font-semibold text-gray-900">$ {fmt(cat.amount)}</span>
              </div>
              <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full rounded-full bg-blue-400 transition-all duration-700" style={{ width: `${cat.pct}%` }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

// ─── Cards Tab ────────────────────────────────────────────────────────────────
function CardsTab({ onCardClick }: { onCardClick: (card: CardData) => void }) {
  const [selected, setSelected] = useState<number>(1);
  return (
    <>
      <div className="mb-5">
        <p className="text-gray-400 text-sm mb-1">My Cards</p>
        <p className="text-3xl font-bold text-gray-900">Wallet</p>
      </div>

      <div className="bg-gradient-to-r from-blue-500 to-blue-700 rounded-2xl p-5 text-white mb-5 shadow-sm">
        <p className="text-white/70 text-sm mb-1">Total Balance</p>
        <p className="text-3xl font-bold">$ {fmt(CARDS.reduce((s, c) => s + c.amount, 0))}</p>
        <p className="text-white/60 text-xs mt-2">{CARDS.length} active cards</p>
      </div>

      <div className="flex flex-col gap-3 mb-5">
        {CARDS.map(card => (
          <div key={card.id}
            onClick={() => { setSelected(card.id); onCardClick(card); }}
            className={cn("flex items-center gap-4 bg-white rounded-2xl p-4 shadow-sm cursor-pointer hover:shadow-md active:scale-[0.98] transition-all duration-150", selected === card.id ? "ring-2 ring-blue-400" : "")}>
            <div className="w-14 h-9 rounded-lg flex-shrink-0 relative overflow-hidden" style={{ background: card.bg }}>
              <div className="absolute inset-0 flex items-center justify-end pr-2">
                {card.type === "mastercard"
                  ? <svg width="24" height="16" viewBox="0 0 38 24"><circle cx="14" cy="12" r="10" fill="#EB001B" /><circle cx="24" cy="12" r="10" fill="#F79E1B" /></svg>
                  : <span className="text-white font-extrabold text-[8px] italic">VISA</span>}
              </div>
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-900 text-sm">{card.label}</p>
              <p className="text-xs text-gray-400">{card.type === "mastercard" ? "Mastercard" : "Visa"}</p>
            </div>
            <div className="text-right">
              <p className="font-bold text-gray-900 text-sm">$ {fmt(card.amount)}</p>
              <p className="text-xs text-green-500">Active</p>
            </div>
          </div>
        ))}
        <button className="flex items-center gap-4 bg-white rounded-2xl p-4 shadow-sm border-2 border-dashed border-gray-200 hover:border-blue-400 hover:bg-blue-50 active:scale-[0.98] transition-all duration-150 cursor-pointer">
          <div className="w-14 h-9 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
            <PlusIcon size={18} color="#aaa" />
          </div>
          <div>
            <p className="font-semibold text-gray-700 text-sm">Add New Card</p>
            <p className="text-xs text-gray-400">Visa or Mastercard</p>
          </div>
        </button>
      </div>

      <p className="font-bold text-gray-900 mb-3">Quick Actions</p>
      <div className="grid grid-cols-4 gap-3">
        {[{ icon: "📤", label: "Send" }, { icon: "📥", label: "Receive" }, { icon: "💱", label: "Exchange" }, { icon: "📊", label: "History" }].map((a, i) => (
          <button key={i} className="flex flex-col items-center gap-2 bg-white rounded-2xl p-3 shadow-sm hover:shadow-md hover:-translate-y-0.5 active:scale-95 transition-all duration-150">
            <span className="text-2xl">{a.icon}</span>
            <span className="text-xs text-gray-600 font-medium">{a.label}</span>
          </button>
        ))}
      </div>
    </>
  );
}

// ─── Profile Tab ──────────────────────────────────────────────────────────────
function ProfileTab() {
  const [notif, setNotif] = useState(true);
  const menuItems = [
    { icon: <EditIcon />,         label: "Edit Profile",  color: "#EEF1FE", textColor: "#4F6BF4" },
    { icon: <ShieldIcon />,       label: "Security",      color: "#dcfce7", textColor: "#22c55e" },
    { icon: <BellSettingsIcon />, label: "Notifications", color: "#fef3c7", textColor: "#f59e0b" },
    { icon: <LogoutIcon />,       label: "Logout",        color: "#fee2e2", textColor: "#f87171" },
  ];
  return (
    <>
      <div className="flex flex-col items-center mb-6 pt-2">
        <div className="relative mb-3">
          <img src="https://i.pravatar.cc/150?img=47" alt="Victoria" className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-md" />
          <button className="absolute bottom-0 right-0 w-7 h-7 bg-blue-500 rounded-full flex items-center justify-center hover:bg-blue-600 active:scale-90 transition-all shadow-sm">
            <PlusIcon size={14} />
          </button>
        </div>
        <p className="font-bold text-gray-900 text-xl">Victoria Smith</p>
        <p className="text-gray-400 text-sm">victoria@email.com</p>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        {[{ label: "Cards", value: "3", icon: "💳" }, { label: "Goals", value: "2", icon: "🎯" }, { label: "Transactions", value: "24", icon: "📋" }].map((s, i) => (
          <div key={i} className="bg-white rounded-2xl p-3 text-center shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-150 cursor-pointer">
            <span className="text-2xl">{s.icon}</span>
            <p className="font-bold text-gray-900 text-lg leading-none mt-1">{s.value}</p>
            <p className="text-xs text-gray-400">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl px-4 py-3.5 shadow-sm mb-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg" style={{ background: "#fef3c7" }}>🔔</div>
          <span className="font-semibold text-gray-700 text-sm">Push Notifications</span>
        </div>
        <button
          onClick={() => setNotif(!notif)}
          className={cn("relative w-12 h-6 rounded-full transition-colors duration-200", notif ? "bg-blue-500" : "bg-gray-200")}
        >
          <span className={cn("absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all duration-200", notif ? "left-6" : "left-0.5")} />
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {menuItems.map((item, i) => (
          <button key={i} className="bg-white rounded-2xl px-4 py-3.5 shadow-sm flex items-center justify-between hover:shadow-md active:scale-[0.98] transition-all duration-150 cursor-pointer w-full text-left">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: item.color, color: item.textColor }}>
                {item.icon}
              </div>
              <span className="font-semibold text-gray-700 text-sm">{item.label}</span>
            </div>
            <span className="text-gray-300"><ChevronRightIcon /></span>
          </button>
        ))}
      </div>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ─── MAIN APP ─────────────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [tab, setTab] = useState<Tab>("home");
  const [showNotif, setShowNotif] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [cardDetail, setCardDetail] = useState<CardData | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [unreadCount, setUnreadCount] = useState(NOTIFICATIONS.filter(n => !n.read).length);

  const navTabs = [
    { key: "home" as Tab,       icon: (a: boolean) => <HomeIcon active={a} /> },
    { key: "statistics" as Tab, icon: (a: boolean) => <BarChartIcon active={a} /> },
    { key: "cards" as Tab,      icon: (a: boolean) => <CardListIcon active={a} /> },
    { key: "profile" as Tab,    icon: (a: boolean) => <UserIcon active={a} /> },
  ];

  return (
    <div className="flex justify-center" style={{ background: "#f7f7f7" }}>
      <div
        className="relative w-full max-w-sm flex flex-col"
        style={{ background: "#f7f7f7", height: "100dvh" }}
      >
        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 pt-10 hide-scrollbar">

          {/* Header */}
          <div className="flex items-center justify-between mb-7">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-sm flex-shrink-0">
                <img src="https://i.pravatar.cc/150?img=47" alt="Victoria" className="w-full h-full object-cover" />
              </div>
              <div>
                <p className="text-gray-400 text-xs leading-none mb-0.5">Hello,</p>
                <p className="font-bold text-gray-900 text-base leading-none">Victoria</p>
              </div>
            </div>
            <button
              onClick={() => { setShowNotif(true); setUnreadCount(0); }}
              className="relative w-11 h-11 bg-white rounded-full flex items-center justify-center shadow-sm text-gray-700 hover:shadow-md hover:scale-105 active:scale-95 transition-all duration-150"
            >
              <BellIcon />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border border-white animate-pulse" />
              )}
            </button>
          </div>

          {/* Tab Content */}
          <div className="animate-fadeIn pb-6" key={tab}>
            {tab === "home"       && <HomeTab transactions={transactions} onStatClick={() => setTab("statistics")} />}
            {tab === "statistics" && <StatisticsTab />}
            {tab === "cards"      && <CardsTab onCardClick={setCardDetail} />}
            {tab === "profile"    && <ProfileTab />}
          </div>
        </div>

        {/* Bottom Navigation — always visible at bottom */}
        <div className="flex-shrink-0 px-5 py-4" style={{ background: "#f7f7f7" }}>
          <div className="bg-white rounded-3xl shadow-lg px-4 py-3 flex items-center justify-between">
            {navTabs.slice(0, 2).map(t => (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={cn("flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all duration-150 hover:bg-gray-50 active:scale-90", tab !== t.key ? "opacity-70" : "")}>
                {t.icon(tab === t.key)}
                {tab === t.key && <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />}
              </button>
            ))}

            <button
              onClick={() => setShowAddModal(true)}
              className="w-14 h-14 rounded-full bg-blue-500 flex items-center justify-center shadow-md -mt-7 border-4 border-white hover:bg-blue-600 hover:shadow-lg active:scale-90 transition-all duration-150"
            >
              <PlusIcon />
            </button>

            {navTabs.slice(2).map(t => (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={cn("flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all duration-150 hover:bg-gray-50 active:scale-90", tab !== t.key ? "opacity-70" : "")}>
                {t.icon(tab === t.key)}
                {tab === t.key && <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />}
              </button>
            ))}
          </div>
        </div>

        {/* Overlays */}
        {showNotif    && <NotificationPanel items={NOTIFICATIONS} onClose={() => setShowNotif(false)} />}
        {showAddModal && <AddModal onClose={() => setShowAddModal(false)} onAdd={tx => setTransactions(p => [tx, ...p])} />}
        {cardDetail   && <CardDetailModal card={cardDetail} onClose={() => setCardDetail(null)} />}
      </div>
    </div>
  );
}
