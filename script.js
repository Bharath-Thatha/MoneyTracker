
let expenses = JSON.parse(localStorage.getItem('expenses')) || [];
let budget = parseFloat(localStorage.getItem('budget')) || 0;
let currentDate = new Date();
let selectedDate = null;

// Save data to localStorage
function saveData() {
    localStorage.setItem('expenses', JSON.stringify(expenses));
    localStorage.setItem('budget', budget);
}

// ========== EXPENSE FORM ==========

const expenseForm = document.getElementById('expenseForm');
const expenseAlert = document.getElementById('expenseAlert');
const expenseDateInput = document.getElementById('expenseDate');

// Set today's date as default
if (expenseDateInput) {
    expenseDateInput.valueAsDate = new Date();
}

if (expenseForm) {
    expenseForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const title = document.getElementById('expenseTitle').value.trim();
        const amount = parseFloat(document.getElementById('expenseAmount').value);
        const category = document.getElementById('expenseCategory').value;
        const date = document.getElementById('expenseDate').value;

        // Validation
        if (!title || !amount || amount <= 0 || !date) {
            showAlert(expenseAlert, 'Please fill all fields correctly!', 'error');
            return;
        }

        // Create expense object
        const expense = {
            id: Date.now(),
            title: title,
            amount: amount,
            category: category,
            date: date
        };

        // Add to expenses array
        expenses.push(expense);
        saveData();

        // Show success message
        showAlert(expenseAlert, 'Expense added successfully!', 'success');

        // Reset form
        expenseForm.reset();
        if (expenseDateInput) {
            expenseDateInput.valueAsDate = new Date();
        }

        // Update UI
        updateUI();
    });
}

// ========== BUDGET FORM ==========

const budgetForm = document.getElementById('budgetForm');
const budgetAlert = document.getElementById('budgetAlert');

if (budgetForm) {
    budgetForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const budgetValue = parseFloat(document.getElementById('monthlyBudget').value);

        if (!budgetValue || budgetValue <= 0) {
            showAlert(budgetAlert, 'Please enter a valid budget!', 'error');
            return;
        }

        budget = budgetValue;
        saveData();

        showAlert(budgetAlert, 'Budget set successfully!', 'success');
        budgetForm.reset();
        updateUI();
    });
}

// ========== ALERT FUNCTION ==========

function showAlert(element, message, type) {
    element.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
    setTimeout(() => {
        element.innerHTML = '';
    }, 3000);
}

// ========== UPDATE UI ==========

function updateUI() {
    updateInsights();
    updateBudgetDisplay();
    updateExpenseList();
    updateCalendar();
    updateChart();
}

// ========== INSIGHTS ==========

function updateInsights() {
    const totalExpensesEl = document.getElementById('totalExpenses');
    const remainingBudgetEl = document.getElementById('remainingBudget');
    const topCategoryEl = document.getElementById('topCategory');

    if (!totalExpensesEl || !remainingBudgetEl || !topCategoryEl) {
        return;
    }

    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const remaining = budget - totalExpenses;
    
    totalExpensesEl.textContent = `₹${totalExpenses.toFixed(2)}`;
    remainingBudgetEl.textContent = `₹${remaining.toFixed(2)}`;
    
    // Find top spending category
    const categoryTotals = {};
    expenses.forEach(exp => {
        categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
    });
    
    let topCategory = '-';
    let maxAmount = 0;
    for (let cat in categoryTotals) {
        if (categoryTotals[cat] > maxAmount) {
            maxAmount = categoryTotals[cat];
            topCategory = cat;
        }
    }
    
    topCategoryEl.textContent = topCategory;
}

// ========== BUDGET DISPLAY ==========

function updateBudgetDisplay() {
    const budgetTotalEl = document.getElementById('budgetTotal');
    const budgetSpentEl = document.getElementById('budgetSpent');
    const budgetRemainingEl = document.getElementById('budgetRemaining');

    if (!budgetTotalEl || !budgetSpentEl || !budgetRemainingEl) {
        return;
    }

    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const remaining = budget - totalExpenses;
    
    budgetTotalEl.textContent = `₹${budget.toFixed(2)}`;
    budgetSpentEl.textContent = `₹${totalExpenses.toFixed(2)}`;
    budgetRemainingEl.textContent = `₹${remaining.toFixed(2)}`;
}

// ========== EXPENSE LIST ==========

function updateExpenseList(filterDate = null) {
    const expenseListDiv = document.getElementById('expenseList');

    if (!expenseListDiv) {
        return;
    }
    
    // Filter expenses if date is selected
    let displayExpenses = filterDate 
        ? expenses.filter(exp => exp.date === filterDate)
        : expenses;
    
    // Sort by date (newest first)
    displayExpenses.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    if (displayExpenses.length === 0) {
        expenseListDiv.innerHTML = `
            <div class="empty-state">
                <svg fill="var(--text-secondary)" viewBox="0 0 24 24">
                    <path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1c-1.3 0-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm0 4c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm6 12H6v-1.4c0-2 4-3.1 6-3.1s6 1.1 6 3.1V19z"/>
                </svg>
                <p>${filterDate ? 'No expenses for this date' : 'No expenses yet. Add your first expense to get started!'}</p>
            </div>
        `;
        return;
    }
    
    expenseListDiv.innerHTML = displayExpenses.map(expense => `
        <div class="expense-item">
            <div class="expense-info">
                <div class="expense-title">
                    ${expense.title}
                    <span class="category-badge category-${expense.category.toLowerCase()}">${expense.category}</span>
                </div>
                <div class="expense-meta">${formatDate(expense.date)}</div>
            </div>
            <div class="expense-amount">₹${expense.amount.toFixed(2)}</div>
            <button class="btn-danger" onclick="deleteExpense(${expense.id})">Delete</button>
        </div>
    `).join('');
}

// ========== DELETE EXPENSE ==========

function deleteExpense(id) {
    if (confirm('Are you sure you want to delete this expense?')) {
        expenses = expenses.filter(exp => exp.id !== id);
        saveData();
        updateUI();
    }
}

// ========== CALENDAR ==========

function updateCalendar() {
    const currentMonthEl = document.getElementById('currentMonth');
    const calendarDays = document.getElementById('calendarDays');

    if (!currentMonthEl || !calendarDays) {
        return;
    }

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    // Update month header
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                      'July', 'August', 'September', 'October', 'November', 'December'];
    currentMonthEl.textContent = `${monthNames[month]} ${year}`;
    
    // Get first day of month and number of days
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    calendarDays.innerHTML = '';
    
    // Add empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
        const emptyDay = document.createElement('div');
        emptyDay.className = 'calendar-day empty';
        calendarDays.appendChild(emptyDay);
    }
    
    // Add days of month
    for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const dayExpenses = expenses.filter(exp => exp.date === dateStr);
        const dayTotal = dayExpenses.reduce((sum, exp) => sum + exp.amount, 0);
        
        const dayDiv = document.createElement('div');
        dayDiv.className = 'calendar-day';
        
        if (dayExpenses.length > 0) {
            dayDiv.classList.add('has-expense');
        }
        
        if (selectedDate === dateStr) {
            dayDiv.classList.add('selected');
        }
        
        dayDiv.innerHTML = `
            <div class="day-number">${day}</div>
            ${dayTotal > 0 ? `<div class="day-total">₹${dayTotal.toFixed(0)}</div>` : ''}
        `;
        
        dayDiv.addEventListener('click', () => {
            selectedDate = selectedDate === dateStr ? null : dateStr;
            updateCalendar();
            updateExpenseList(selectedDate);
        });
        
        calendarDays.appendChild(dayDiv);
    }
}

// Calendar navigation
const prevMonthButton = document.getElementById('prevMonth');
if (prevMonthButton) {
    prevMonthButton.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        selectedDate = null;
        updateCalendar();
        updateExpenseList();
    });
}

const nextMonthButton = document.getElementById('nextMonth');
if (nextMonthButton) {
    nextMonthButton.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        selectedDate = null;
        updateCalendar();
        updateExpenseList();
    });
}

// ========== CHART ==========

function updateChart() {
    const canvas = document.getElementById('expenseChart');
    if (!canvas) {
        return;
    }

    const ctx = canvas.getContext('2d');
    
    // Calculate category totals
    const categoryTotals = {
        Food: 0,
        Household: 0,
        Travel: 0,
        Others: 0
    };
    
    expenses.forEach(exp => {
        categoryTotals[exp.category] += exp.amount;
    });
    
    // Filter out categories with 0 spending
    const categories = Object.keys(categoryTotals).filter(cat => categoryTotals[cat] > 0);
    const values = categories.map(cat => categoryTotals[cat]);
    
    if (values.length === 0) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#b0b0b0';
        ctx.font = '16px DM Sans';
        ctx.textAlign = 'center';
        ctx.fillText('No data to display', canvas.width / 2, canvas.height / 2);
        return;
    }
    
    // Colors for categories
    const colors = {
        Food: '#4caf50',
        Household: '#2196f3',
        Travel: '#9c27b0',
        Others: '#ff9800'
    };
    
    // Clear canvas
    canvas.width = 400;
    canvas.height = 400;
    
    // Draw pie chart
    const total = values.reduce((a, b) => a + b, 0);
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 40;
    
    let currentAngle = -Math.PI / 2;
    
    categories.forEach((cat, i) => {
        const sliceAngle = (values[i] / total) * 2 * Math.PI;
        
        // Draw slice
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
        ctx.lineTo(centerX, centerY);
        ctx.fillStyle = colors[cat];
        ctx.fill();
        
        // Draw label
        const labelAngle = currentAngle + sliceAngle / 2;
        const labelX = centerX + Math.cos(labelAngle) * (radius + 30);
        const labelY = centerY + Math.sin(labelAngle) * (radius + 30);
        
        ctx.fillStyle = '#ffffff';
        ctx.font = '14px DM Sans';
        ctx.textAlign = 'center';
        ctx.fillText(cat, labelX, labelY);
        ctx.font = '12px Space Mono';
        ctx.fillText(`₹${values[i].toFixed(0)}`, labelX, labelY + 16);
        
        currentAngle += sliceAngle;
    });
}

// ========== UTILITY FUNCTIONS ==========

function formatDate(dateStr) {
    const date = new Date(dateStr);
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

// ========== INITIALIZE ==========

// Load saved budget into input field
if (budget > 0) {
    const monthlyBudgetInput = document.getElementById('monthlyBudget');
    if (monthlyBudgetInput) {
        monthlyBudgetInput.value = budget;
    }
}

// Initial UI update
updateUI();