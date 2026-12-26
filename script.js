const form = document.getElementById("transactionForm");
const list = document.getElementById("transactionList");
const filter = document.getElementById("filter");
const dateInput = document.getElementById("date");

let transactions = JSON.parse(localStorage.getItem("budgetTransactions") || "[]");
dateInput.value = new Date().toISOString().slice(0, 10);

function money(value) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(value);
}

function save() {
  localStorage.setItem("budgetTransactions", JSON.stringify(transactions));
}

function render() {
  const totalIncome = transactions.filter(t => t.type === "income").reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === "expense").reduce((sum, t) => sum + t.amount, 0);
  document.getElementById("income").textContent = money(totalIncome);
  document.getElementById("expense").textContent = money(totalExpense);
  document.getElementById("balance").textContent = money(totalIncome - totalExpense);

  const visible = transactions.filter(t => filter.value === "all" || t.type === filter.value)
    .slice().sort((a, b) => b.date.localeCompare(a.date));
  list.innerHTML = "";
  document.getElementById("emptyMessage").style.display = visible.length ? "none" : "block";

  visible.forEach(t => {
    const row = document.createElement("tr");
    const values = [t.description, t.category, t.date];
    values.forEach(value => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    });
    const typeCell = document.createElement("td");
    const pill = document.createElement("span");
    pill.className = "type-pill" + (t.type === "expense" ? " expense" : "");
    pill.textContent = t.type === "income" ? "Income" : "Expense";
    typeCell.appendChild(pill);
    row.appendChild(typeCell);

    const amountCell = document.createElement("td");
    amountCell.className = t.type === "income" ? "positive" : "negative";
    amountCell.textContent = (t.type === "income" ? "+" : "−") + money(t.amount);
    row.appendChild(amountCell);

    const actionCell = document.createElement("td");
    const button = document.createElement("button");
    button.className = "delete";
    button.textContent = "Delete";
    button.type = "button";
    button.addEventListener("click", () => {
      transactions = transactions.filter(item => item.id !== t.id);
      save();
      render();
    });
    actionCell.appendChild(button);
    row.appendChild(actionCell);
    list.appendChild(row);
  });
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const description = document.getElementById("description").value.trim();
  const amount = Number(document.getElementById("amount").value);
  if (!description || !Number.isFinite(amount) || amount <= 0 || !dateInput.value) {
    alert("Please enter a description, a valid amount and a date.");
    return;
  }
  transactions.push({
    id: Date.now().toString(),
    description,
    amount,
    type: document.getElementById("type").value,
    category: document.getElementById("category").value,
    date: dateInput.value
  });
  save();
  form.reset();
  dateInput.value = new Date().toISOString().slice(0, 10);
  render();
});

filter.addEventListener("change", render);
render();