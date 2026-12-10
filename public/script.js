const itemForm = document.getElementById('itemForm');
const calculationForm = document.getElementById('calculationForm');
const itemNameInput = document.getElementById('itemName');
const buyingPriceInput = document.getElementById('buyingPrice');
const purchaseDateInput = document.getElementById('purchaseDate');
const calculationItemSelect = document.getElementById('calculationItem');
const calculationBuyingPriceInput = document.getElementById('calculationBuyingPrice');
const sellingPriceInput = document.getElementById('sellingPrice');
const expenseInput = document.getElementById('expense');
const resultBox = document.getElementById('resultBox');
const resultLabel = document.getElementById('resultLabel');
const netProfitOutput = document.getElementById('netProfit');
const resultFormula = document.getElementById('resultFormula');
const saveCalculationButton = document.getElementById('saveCalculation');
const itemsTableBody = document.getElementById('itemsTableBody');
const calculationsTableBody = document.getElementById('calculationsTableBody');
const emptyItems = document.getElementById('emptyItems');
const emptyCalculations = document.getElementById('emptyCalculations');
const notice = document.getElementById('notice');

let items = [];
let currentCalculation = null;

function formatMoney(value) {
    return Number(value).toFixed(2);
}

function formatDate(value) {
    return String(value).slice(0, 10);
}

function localDateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function setNotice(message, isError = false) {
    notice.textContent = message;
    notice.classList.toggle('error', isError);
    notice.classList.toggle('hidden', !message);
}

async function requestJson(url, options) {
    const response = await fetch(url, options);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        const fieldErrors = data.errors
            ? Object.entries(data.errors).map(([field, message]) => `${field}: ${message}`).join(' ')
            : '';
        throw new Error([data.message || `Request failed (${response.status}).`, fieldErrors]
            .filter(Boolean)
            .join(' '));
    }

    return data;
}

function makeCell(value) {
    const cell = document.createElement('td');
    cell.textContent = value;
    return cell;
}

function invalidateCalculation() {
    currentCalculation = null;
    resultBox.classList.add('hidden');
    saveCalculationButton.disabled = true;
}

function renderItems(preferredItemId) {
    const selectedItemId = preferredItemId || calculationItemSelect.value;
    itemsTableBody.replaceChildren();

    for (const item of items) {
        const row = document.createElement('tr');
        row.append(
            makeCell(item.itemName),
            makeCell(formatMoney(item.buyingPrice)),
            makeCell(formatDate(item.purchaseDate))
        );

        const actionCell = document.createElement('td');
        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.className = 'delete-btn';
        deleteButton.dataset.itemId = item._id;
        deleteButton.textContent = 'Delete';
        actionCell.append(deleteButton);
        row.append(actionCell);
        itemsTableBody.append(row);
    }

    emptyItems.classList.toggle('hidden', items.length > 0);

    calculationItemSelect.replaceChildren(new Option('Choose an item', ''));
    for (const item of items) {
        calculationItemSelect.add(new Option(`${item.itemName} — ${formatMoney(item.buyingPrice)} ETB`, item._id));
    }

    if (items.some((item) => item._id === selectedItemId)) {
        calculationItemSelect.value = selectedItemId;
    } else {
        calculationItemSelect.value = '';
    }
    updateSelectedItemPrice();
}

function updateSelectedItemPrice() {
    const item = items.find((entry) => entry._id === calculationItemSelect.value);
    calculationBuyingPriceInput.value = item ? formatMoney(item.buyingPrice) : '';
    invalidateCalculation();
}

function renderCalculations(calculations) {
    calculationsTableBody.replaceChildren();

    for (const calculation of calculations) {
        const row = document.createElement('tr');
        row.append(
            makeCell(calculation.itemName),
            makeCell(formatMoney(calculation.buyingPrice)),
            makeCell(formatMoney(calculation.sellingPrice)),
            makeCell(formatMoney(calculation.expense))
        );

        const resultCell = makeCell(
            `${calculation.netProfit > 0 ? '+' : ''}${formatMoney(calculation.netProfit)} ETB`
        );
        resultCell.classList.add(
            calculation.netProfit > 0 ? 'profit-positive' : calculation.netProfit < 0 ? 'profit-negative' : 'profit-even'
        );
        row.append(resultCell, makeCell(formatDate(calculation.calculatedAt)));
        calculationsTableBody.append(row);
    }

    emptyCalculations.classList.toggle('hidden', calculations.length > 0);
}

async function loadItems(preferredItemId) {
    items = await requestJson('/api/items');
    renderItems(preferredItemId);
}

async function loadCalculations() {
    const calculations = await requestJson('/api/calculations');
    renderCalculations(calculations);
}

function showCalculation(netProfit, buyingPrice, sellingPrice, expense) {
    const outcome = netProfit > 0 ? 'Profit' : netProfit < 0 ? 'Loss' : 'Break-even';
    resultBox.classList.remove('hidden', 'profit-positive', 'profit-negative', 'profit-even');
    resultBox.classList.add(netProfit > 0 ? 'profit-positive' : netProfit < 0 ? 'profit-negative' : 'profit-even');
    resultLabel.textContent = outcome;
    netProfitOutput.textContent = `${netProfit > 0 ? '+' : ''}${formatMoney(netProfit)}`;
    resultFormula.textContent =
        `${formatMoney(sellingPrice)} − (${formatMoney(buyingPrice)} + ${formatMoney(expense)})`;
}

itemForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const itemName = itemNameInput.value.trim();
    const buyingPriceValue = buyingPriceInput.value.trim();
    const buyingPrice = Number(buyingPriceValue);
    const purchaseDate = purchaseDateInput.value;

    if (!itemName) {
        setNotice('itemName: Enter an item name.', true);
        itemNameInput.focus();
        return;
    }

    if (!buyingPriceValue || !Number.isFinite(buyingPrice) || buyingPrice < 0) {
        setNotice('buyingPrice: Enter a valid non-negative number. Decimal prices are supported.', true);
        buyingPriceInput.focus();
        return;
    }

    const parsedPurchaseDate = new Date(`${purchaseDate}T00:00:00.000Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(purchaseDate) ||
        Number.isNaN(parsedPurchaseDate.getTime()) ||
        parsedPurchaseDate.toISOString().slice(0, 10) !== purchaseDate) {
        setNotice('purchaseDate: Choose a valid purchase date.', true);
        purchaseDateInput.focus();
        return;
    }

    itemNameInput.value = itemName;

    try {
        const savedItem = await requestJson('/api/items', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                itemName,
                buyingPrice,
                purchaseDate
            })
        });

        itemForm.reset();
        purchaseDateInput.value = localDateString();
        await loadItems(savedItem._id);
        setNotice('Item registered successfully.');
    } catch (error) {
        setNotice(error.message, true);
    }
});

itemsTableBody.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-item-id]');
    if (!button) {
        return;
    }

    button.disabled = true;
    try {
        await requestJson(`/api/items/${encodeURIComponent(button.dataset.itemId)}`, { method: 'DELETE' });
        await loadItems();
        setNotice('Item deleted. Previously saved calculations are kept in history.');
    } catch (error) {
        button.disabled = false;
        setNotice(error.message, true);
    }
});

calculationItemSelect.addEventListener('change', updateSelectedItemPrice);

calculationForm.addEventListener('input', (event) => {
    if (event.target !== calculationItemSelect) {
        invalidateCalculation();
    }
});

calculationForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const item = items.find((entry) => entry._id === calculationItemSelect.value);
    if (!item) {
        setNotice('Choose a registered item before calculating.', true);
        return;
    }

    const sellingPrice = Number(sellingPriceInput.value);
    const expense = Number(expenseInput.value);
    if (!Number.isFinite(sellingPrice) || sellingPrice < 0 || !Number.isFinite(expense) || expense < 0) {
        setNotice('Enter valid non-negative prices and expenses.', true);
        return;
    }

    const netProfit = sellingPrice - (item.buyingPrice + expense);
    currentCalculation = {
        itemId: item._id,
        sellingPrice,
        expense
    };
    showCalculation(netProfit, item.buyingPrice, sellingPrice, expense);
    saveCalculationButton.disabled = false;
    setNotice('');
});

saveCalculationButton.addEventListener('click', async () => {
    if (!currentCalculation) {
        return;
    }

    saveCalculationButton.disabled = true;
    try {
        await requestJson('/api/calculations', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(currentCalculation)
        });
        currentCalculation = null;
    } catch (error) {
        saveCalculationButton.disabled = false;
        setNotice(error.message, true);
        return;
    }

    try {
        await loadCalculations();
        setNotice('Calculation saved to history.');
    } catch (error) {
        setNotice(`Calculation saved, but history could not be refreshed: ${error.message}`, true);
    }
});

purchaseDateInput.value = localDateString();
Promise.all([loadItems(), loadCalculations()]).catch((error) => {
    setNotice(error.message, true);
});
