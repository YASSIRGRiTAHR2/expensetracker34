const balance = document.getElementById('balance');
const money_plus = document.getElementById('money-plus');
const money_minus = document.getElementById('money-minus');
const list = document.getElementById('list');
const form = document.getElementById('form');
const text = document.getElementById('text');
const amount = document.getElementById('amount');
const filterSelect = document.getElementById('filter');
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');

// Chart initialization
const ctx = document.getElementById('myChart').getContext('2d');
let myChart;

// Data Loading
const localStorageTransactions = JSON.parse(localStorage.getItem('transactions'));
let transactions = localStorage.getItem('transactions') !== null ? localStorageTransactions : [];

// Theme init
if (localStorage.getItem('selected-theme') === 'dark') {
    document.body.setAttribute('data-theme', 'dark');
    themeIcon.classList.replace('fa-moon', 'fa-sun');
}

// 1. Filter and Theme Logic
themeToggle.addEventListener('click', () => {
    const isDark = document.body.getAttribute('data-theme') === 'dark';
    if (isDark) {
        document.body.removeAttribute('data-theme');
        themeIcon.classList.replace('fa-sun', 'fa-moon');
        localStorage.setItem('selected-theme', 'light');
    } else {
        document.body.setAttribute('data-theme', 'dark');
        themeIcon.classList.replace('fa-moon', 'fa-sun');
        localStorage.setItem('selected-theme', 'dark');
    }
    if (myChart) updateChartColors();
});

filterSelect.addEventListener('change', init);

// 2. Transaction Logic
function addTransaction(e) {
    e.preventDefault();
    if (text.value.trim() === '' || amount.value.trim() === '') return alert('Please add description and amount');
    
    const transaction = {
        id: Math.floor(Math.random() * 10000000),
        text: text.value,
        amount: +amount.value,
        date: new Date().getTime() // New: Store timestamp
    };

    transactions.push(transaction);
    updateLocalStorage();
    init();
    text.value = '';
    amount.value = '';
}

function removeTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    updateLocalStorage();
    init();
}

// 3. Calculation & UI Update
function updateValues() {
    const filtered = getFilteredTransactions();
    const amounts = filtered.map(t => t.amount);
    
    const total = amounts.reduce((acc, item) => (acc += item), 0).toFixed(2);
    const inc = amounts.filter(item => item > 0).reduce((acc, item) => (acc += item), 0).toFixed(2);
    const exp = (amounts.filter(item => item < 0).reduce((acc, item) => (acc += item), 0) * -1).toFixed(2);

    balance.innerText = `$${total}`;
    money_plus.innerText = `+$${inc}`;
    money_minus.innerText = `-$${exp}`;

    updateChart(inc, exp);
}

function getFilteredTransactions() {
    if (filterSelect.value === '7days') {
        const now = new Date().getTime();
        const week = 7 * 24 * 60 * 60 * 1000;
        return transactions.filter(t => (now - t.date) <= week);
    }
    return transactions;
}

function addTransactionDOM(t) {
    const sign = t.amount < 0 ? '-' : '+';
    const item = document.createElement('li');
    item.classList.add(t.amount < 0 ? 'minus' : 'plus');
    item.innerHTML = `
        ${t.text} <span>${sign}$${Math.abs(t.amount).toFixed(2)}</span>
        <button class="delete-btn" onclick="removeTransaction(${t.id})">x</button>
    `;
    list.appendChild(item);
}

// 4. Chart Management
function updateChart(inc, exp) {
    const isDark = document.body.getAttribute('data-theme') === 'dark';
    if (!myChart) {
        myChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Income', 'Expense'],
                datasets: [{
                    data: [inc, exp],
                    backgroundColor: ['#2ecc71', '#ff7675'],
                    borderWidth: 0
                }]
            },
            options: { plugins: { legend: { labels: { color: isDark ? '#fff' : '#333' } } } }
        });
    } else {
        myChart.data.datasets[0].data = [inc, exp];
        myChart.update();
    }
}

function updateChartColors() {
    const isDark = document.body.getAttribute('data-theme') === 'dark';
    myChart.options.plugins.legend.labels.color = isDark ? '#fff' : '#333';
    myChart.update();
}

function updateLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

function init() {
    list.innerHTML = '';
    const filtered = getFilteredTransactions();
    filtered.forEach(addTransactionDOM);
    updateValues();
}

init();
form.addEventListener('submit', addTransaction);