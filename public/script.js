const authView = document.getElementById('authView');
const authForm = document.getElementById('authForm');
const authUsernameInput = document.getElementById('authUsername');
const authEmailInput = document.getElementById('authEmail');
const authEmailGroup = document.getElementById('authEmailGroup');
const authPasswordInput = document.getElementById('authPassword');
const authHeading = document.getElementById('authHeading');
const authDescription = document.getElementById('authDescription');
const authMessage = document.getElementById('authMessage');
const authSubmit = document.getElementById('authSubmit');
const passwordHint = document.getElementById('passwordHint');
const loginModeButton = document.getElementById('loginModeButton');
const registerModeButton = document.getElementById('registerModeButton');
const dashboardView = document.getElementById('dashboardView');
const roleSelectorView = document.getElementById('roleSelectorView');
const ownerWorkspace = document.getElementById('ownerWorkspace');
const sellerWorkspace = document.getElementById('sellerWorkspace');
const sessionControls = document.getElementById('sessionControls');
const ownerNavigation = document.getElementById('ownerNavigation');
const registrationViewButton = document.getElementById('registrationViewButton');
const batchViewButton = document.getElementById('batchViewButton');
const chooseOwnerRoleButton = document.getElementById('chooseOwnerRole');
const chooseSellerRoleButton = document.getElementById('chooseSellerRole');
const switchRoleButton = document.getElementById('switchRoleButton');
const capitalCard = document.getElementById('capitalCard');
const registrationCard = document.getElementById('registrationCard');
const batchCard = document.getElementById('batchCard');
const historyCard = document.getElementById('historyCard');
const currentUsername = document.getElementById('currentUsername');
const logoutButton = document.getElementById('logoutButton');
const calculateItemEntryButton = document.getElementById('calculateItemEntry');
const batchForm = document.getElementById('batchForm');
const batchItemsContainer = document.getElementById('batchItems');
const addBatchItemButton = document.getElementById('addBatchItem');
const batchResult = document.getElementById('batchResult');
const batchResultLabel = document.getElementById('batchResultLabel');
const batchProfitBadge = document.getElementById('batchProfitBadge');
const batchNetProfitOutput = document.getElementById('batchNetProfit');
const batchBuyingTotal = document.getElementById('batchBuyingTotal');
const batchSellingTotal = document.getElementById('batchSellingTotal');
const batchExpenseTotal = document.getElementById('batchExpenseTotal');
const batchEmptyInventory = document.getElementById('batchEmptyInventory');
const registerFromBatchButton = document.getElementById('registerFromBatch');
const quickCalculation = document.getElementById('quickCalculation');
const batchStartingCapital = document.getElementById('batchStartingCapital');
const batchCapitalAfterCost = document.getElementById('batchCapitalAfterCost');
const batchCapitalCostStatus = document.getElementById('batchCapitalCostStatus');
const batchProjectedCapital = document.getElementById('batchProjectedCapital');
const saveBatchCalculationButton = document.getElementById('saveBatchCalculation');
const capitalForm = document.getElementById('capitalForm');
const startingCapitalInput = document.getElementById('startingCapital');
const saveCapitalButton = document.getElementById('saveCapital');
const startingCapitalSummary = document.getElementById('startingCapitalSummary');
const inventoryCostSummary = document.getElementById('inventoryCostSummary');
const savedProfitSummary = document.getElementById('savedProfitSummary');
const itemForm = document.getElementById('itemForm');
const calculationForm = document.getElementById('calculationForm');
const itemNameInput = document.getElementById('itemName');
const buyingPriceInput = document.getElementById('buyingPrice');
const ownerSellingPriceInput = document.getElementById('ownerSellingPrice');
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
const sellerItemForm = document.getElementById('sellerItemForm');
const sellerItemNameInput = document.getElementById('sellerItemName');
const sellerBuyingPriceInput = document.getElementById('sellerBuyingPrice');
const sellerSellingPriceInput = document.getElementById('sellerSellingPrice');
const sellerPurchaseDateInput = document.getElementById('sellerPurchaseDate');
const sellerItemsTableBody = document.getElementById('sellerItemsTableBody');
const sellerEmptyItems = document.getElementById('sellerEmptyItems');
const sellerCalculationForm = document.getElementById('sellerCalculationForm');
const sellerCalculationItemSelect = document.getElementById('sellerCalculationItem');
const sellerCalculationBuyingPriceInput = document.getElementById('sellerCalculationBuyingPrice');
const sellerCalculationSellingPriceInput = document.getElementById('sellerCalculationSellingPrice');
const sellerCalculationExpenseInput = document.getElementById('sellerCalculationExpense');
const sellerResultBox = document.getElementById('sellerResultBox');
const sellerResultLabel = document.getElementById('sellerResultLabel');
const sellerNetProfitOutput = document.getElementById('sellerNetProfit');
const sellerResultFormula = document.getElementById('sellerResultFormula');
const saveSellerCalculationButton = document.getElementById('saveSellerCalculation');
const sellerCalculationsTableBody = document.getElementById('sellerCalculationsTableBody');
const sellerEmptyCalculations = document.getElementById('sellerEmptyCalculations');
const notice = document.getElementById('notice');

const authTokenKey = 'profitCalculatorAuthToken';
let authToken = localStorage.getItem(authTokenKey);
let authMode = 'login';
let currentRole = null;
let items = [];
let calculations = [];
let startingCapital = 0;
let currentCalculation = null;
let currentBatchCalculation = null;
let batchRowCount = 0;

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

function setAuthMessage(message, isError = true) {
    authMessage.textContent = message;
    authMessage.classList.toggle('error', isError);
    authMessage.classList.toggle('hidden', !message);
}

function setAuthMode(mode) {
    authMode = mode;
    const isRegistering = mode === 'register';
    authHeading.textContent = isRegistering ? 'Create Account' : 'Login';
    authDescription.textContent = isRegistering
        ? 'Create an account to keep your inventory and profit history private.'
        : 'Log in to manage your inventory and profit history.';
    authSubmit.textContent = isRegistering ? 'Create Account' : 'Login';
    authEmailGroup.classList.toggle('hidden', !isRegistering);
    authEmailInput.disabled = !isRegistering;
    authEmailInput.required = isRegistering;
    authPasswordInput.minLength = isRegistering ? 8 : 0;
    authPasswordInput.autocomplete = isRegistering ? 'new-password' : 'current-password';
    passwordHint.classList.toggle('hidden', !isRegistering);
    loginModeButton.classList.toggle('active', !isRegistering);
    registerModeButton.classList.toggle('active', isRegistering);
    loginModeButton.setAttribute('aria-selected', String(!isRegistering));
    registerModeButton.setAttribute('aria-selected', String(isRegistering));
    setAuthMessage('');
}

function showAuth(message = '') {
    authView.classList.remove('hidden');
    dashboardView.classList.add('hidden');
    sessionControls.classList.add('hidden');
    setAuthMessage(message);
}

function routeForHash(hash) {
    if (hash === '#owner' || hash === '#register') {
        return { role: 'owner', ownerView: 'register', hash: '#owner' };
    }
    if (hash === '#owner-batch' || hash === '#batch') {
        return { role: 'owner', ownerView: 'batch', hash: '#owner-batch' };
    }
    if (hash === '#seller') {
        return { role: 'seller', ownerView: 'register', hash: '#seller' };
    }
    return { role: null, ownerView: 'register', hash: '#choose-role' };
}

function showDashboard(user, forceRoleSelector = false) {
    authView.classList.add('hidden');
    dashboardView.classList.remove('hidden');
    sessionControls.classList.remove('hidden');
    currentUsername.textContent = user.username;
    const hash = forceRoleSelector ? '#choose-role' : location.hash;
    const route = routeForHash(hash);
    if (location.hash !== route.hash) {
        history.replaceState(null, '', `${location.pathname}${location.search}${route.hash}`);
    }
    applyWorkspaceHash(route.hash);
    setNotice('');
}

function setOwnerView(view) {
    const isRegistrationView = view === 'register';
    capitalCard.classList.toggle('hidden', !isRegistrationView);
    registrationCard.classList.toggle('hidden', !isRegistrationView);
    batchCard.classList.toggle('hidden', isRegistrationView);
    historyCard.classList.toggle('hidden', isRegistrationView);
    registrationViewButton.classList.toggle('active', isRegistrationView);
    batchViewButton.classList.toggle('active', !isRegistrationView);
    registrationViewButton.setAttribute('aria-selected', String(isRegistrationView));
    batchViewButton.setAttribute('aria-selected', String(!isRegistrationView));
}

function applyWorkspaceHash(hash) {
    const route = routeForHash(hash);
    const roleChanged = route.role !== currentRole;
    if (roleChanged) {
        clearRoleData();
        currentRole = route.role;
    }

    roleSelectorView.classList.toggle('hidden', route.role !== null);
    ownerWorkspace.classList.toggle('hidden', route.role !== 'owner');
    sellerWorkspace.classList.toggle('hidden', route.role !== 'seller');
    ownerNavigation.classList.toggle('hidden', route.role !== 'owner');
    switchRoleButton.classList.toggle('hidden', route.role === null);
    if (route.role === 'owner') {
        setOwnerView(route.ownerView);
    }

    if (roleChanged && route.role) {
        loadRoleData(route.role);
    }
}

function navigateToHash(hash) {
    applyWorkspaceHash(hash);
    if (location.hash !== hash) {
        location.hash = hash;
    }
}

function clearRoleData() {
    items = [];
    calculations = [];
    currentCalculation = null;
    invalidateBatchCalculation();
    batchItemsContainer.replaceChildren();
    batchRowCount = 0;
    updateBatchInventory();
    itemForm.reset();
    sellerItemForm.reset();
    calculationForm.reset();
    sellerCalculationForm.reset();
    purchaseDateInput.value = localDateString();
    sellerPurchaseDateInput.value = localDateString();
    itemsTableBody.replaceChildren();
    sellerItemsTableBody.replaceChildren();
    calculationsTableBody.replaceChildren();
    sellerCalculationsTableBody.replaceChildren();
    emptyItems.classList.remove('hidden');
    sellerEmptyItems.classList.remove('hidden');
    emptyCalculations.classList.remove('hidden');
    sellerEmptyCalculations.classList.remove('hidden');
    calculationItemSelect.replaceChildren(new Option('Choose an item', ''));
    sellerCalculationItemSelect.replaceChildren(new Option('Choose an item', ''));
    calculationBuyingPriceInput.value = '';
    sellerCalculationBuyingPriceInput.value = '';
    resultBox.classList.add('hidden');
    sellerResultBox.classList.add('hidden');
    saveCalculationButton.disabled = true;
    saveSellerCalculationButton.disabled = true;
}

async function loadRoleData(role) {
    const requests = [loadItems(undefined, role), loadCalculations(role)];
    if (role === 'owner') {
        requests.push(loadCapital());
    }
    try {
        await Promise.all(requests);
        if (currentRole === role) {
            setNotice('');
        }
    } catch (error) {
        if (currentRole === role) {
            setNotice(error.message, true);
        }
    }
}

function clearDashboardData() {
    startingCapital = 0;
    clearRoleData();
    capitalForm.reset();
    renderCapitalSummary();
    currentRole = null;
    setNotice('');
}

function handleSessionExpired() {
    authToken = null;
    localStorage.removeItem(authTokenKey);
    clearDashboardData();
    setAuthMode('login');
    showAuth('Your session has expired. Please log in again.');
}

async function requestJson(url, options = {}) {
    const headers = new Headers(options.headers || {});
    if (authToken) {
        headers.set('Authorization', `Bearer ${authToken}`);
    }

    const response = await fetch(url, { ...options, headers });
    const data = await response.json().catch(() => ({}));

    if (response.status === 401 && authToken) {
        handleSessionExpired();
    }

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
    sellerResultBox.classList.add('hidden');
    saveCalculationButton.disabled = true;
    saveSellerCalculationButton.disabled = true;
}

function renderItems(preferredItemId) {
    if (currentRole === 'owner') {
        const selectedItemId = preferredItemId || calculationItemSelect.value;
        itemsTableBody.replaceChildren();

        for (const item of items) {
            const row = document.createElement('tr');
            row.append(
                makeCell(item.itemName),
                makeCell(formatMoney(item.buyingPrice)),
                makeCell(item.sellingPrice === undefined ? '—' : formatMoney(item.sellingPrice)),
                makeCell(formatDate(item.purchaseDate))
            );
            row.append(makeItemDeleteButton(item._id));
            itemsTableBody.append(row);
        }

        emptyItems.classList.toggle('hidden', items.length > 0);
        updateBatchInventory();
        renderCapitalSummary();
        populateItemSelect(calculationItemSelect);
        calculationItemSelect.value = items.some((item) => item._id === selectedItemId)
            ? selectedItemId
            : '';
        updateSelectedItemPrice();
    } else {
        const selectedItemId = preferredItemId || sellerCalculationItemSelect.value;
        sellerItemsTableBody.replaceChildren();
        for (const item of items) {
            const row = document.createElement('tr');
            row.append(
                makeCell(item.itemName),
                makeCell(formatMoney(item.buyingPrice)),
                makeCell(item.sellingPrice === undefined ? '—' : formatMoney(item.sellingPrice)),
                makeCell(formatDate(item.purchaseDate))
            );
            row.append(makeItemDeleteButton(item._id));
            sellerItemsTableBody.append(row);
        }
        sellerEmptyItems.classList.toggle('hidden', items.length > 0);
        populateItemSelect(sellerCalculationItemSelect);
        sellerCalculationItemSelect.value = items.some((item) => item._id === selectedItemId)
            ? selectedItemId
            : '';
        updateSellerSelectedItemPrice(Boolean(preferredItemId));
    }
}

function makeItemDeleteButton(itemId) {
    const actionCell = document.createElement('td');
    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'delete-btn';
    deleteButton.dataset.itemId = itemId;
    deleteButton.textContent = 'Delete';
    actionCell.append(deleteButton);
    return actionCell;
}

function populateItemSelect(select) {
    select.replaceChildren(new Option('Choose an item', ''));
    for (const item of items) {
        select.add(new Option(`${item.itemName} — ${formatMoney(item.buyingPrice)} ETB`, item._id));
    }
}

function updateSelectedItemPrice() {
    const item = items.find((entry) => entry._id === calculationItemSelect.value);
    calculationBuyingPriceInput.value = item ? formatMoney(item.buyingPrice) : '';
    sellingPriceInput.value = item && item.sellingPrice !== undefined
        ? formatMoney(item.sellingPrice)
        : '';
    invalidateCalculation();
}

function updateSellerSelectedItemPrice(useRegisteredSellingPrice = false) {
    const item = items.find((entry) => entry._id === sellerCalculationItemSelect.value);
    sellerCalculationBuyingPriceInput.value = item ? formatMoney(item.buyingPrice) : '';
    if (useRegisteredSellingPrice || !item) {
        sellerCalculationSellingPriceInput.value = item && item.sellingPrice !== undefined
            ? formatMoney(item.sellingPrice)
            : '';
    }
    invalidateCalculation();
}

function renderCalculations(calculationEntries) {
    calculations = calculationEntries;
    const tableBody = currentRole === 'seller' ? sellerCalculationsTableBody : calculationsTableBody;
    const emptyState = currentRole === 'seller' ? sellerEmptyCalculations : emptyCalculations;
    calculationsTableBody.replaceChildren();
    sellerCalculationsTableBody.replaceChildren();

    for (const calculation of calculationEntries) {
        const isBatch = Array.isArray(calculation.items);
        const itemCell = makeCell(isBatch
            ? `${calculation.items.length} items`
            : calculation.itemName);
        if (isBatch) {
            itemCell.title = calculation.items.map((item) => item.itemName).join(', ');
        }
        const row = document.createElement('tr');
        row.append(
            itemCell,
            makeCell(formatMoney(isBatch ? calculation.totalBuyingCost : calculation.buyingPrice)),
            makeCell(formatMoney(isBatch ? calculation.totalSellingRevenue : calculation.sellingPrice)),
            makeCell(formatMoney(isBatch ? calculation.totalExpense : calculation.expense))
        );

        const resultCell = makeCell(
            `${calculation.netProfit > 0 ? '+' : ''}${formatMoney(calculation.netProfit)} ETB`
        );
        resultCell.classList.add(
            calculation.netProfit > 0 ? 'profit-positive' : calculation.netProfit < 0 ? 'profit-negative' : 'profit-even'
        );
        row.append(resultCell, makeCell(formatDate(calculation.calculatedAt)));
        tableBody.append(row);
    }

    emptyState.classList.toggle('hidden', calculationEntries.length > 0);
    if (currentRole === 'owner') {
        renderCapitalSummary();
    }
}

function renderCapitalSummary() {
    startingCapitalSummary.textContent = formatMoney(startingCapital);
    inventoryCostSummary.textContent = formatMoney(
        items.reduce((total, item) => total + Number(item.buyingPrice), 0)
    );
    savedProfitSummary.textContent = formatMoney(
        calculations.reduce((total, calculation) => total + Number(calculation.netProfit), 0)
    );
}

function invalidateBatchCalculation() {
    currentBatchCalculation = null;
    batchResult.classList.add('hidden');
    saveBatchCalculationButton.disabled = true;
}

function renderBatchCalculation() {
    const { buyingCost, sellingRevenue, expense, netProfit } = currentBatchCalculation;
    const isProfit = netProfit > 0;
    const isLoss = netProfit < 0;
    const outcome = isProfit ? 'Profit' : isLoss ? 'Loss' : 'Break-even';
    const capitalAfterCost = startingCapital - buyingCost;

    batchResult.classList.remove('hidden', 'profit-positive', 'profit-negative', 'profit-even');
    batchResult.classList.add(isProfit ? 'profit-positive' : isLoss ? 'profit-negative' : 'profit-even');
    batchProfitBadge.className = `profit-status-badge ${isProfit ? 'profit-positive' : isLoss ? 'profit-negative' : 'profit-even'}`;
    batchProfitBadge.textContent = outcome;
    batchResultLabel.textContent = `Overall ${isProfit ? 'profit' : isLoss ? 'loss' : 'break-even'}`;
    batchNetProfitOutput.textContent = `${isProfit ? '+' : ''}${formatMoney(netProfit)}`;
    batchBuyingTotal.textContent = formatMoney(buyingCost);
    batchSellingTotal.textContent = formatMoney(sellingRevenue);
    batchExpenseTotal.textContent = formatMoney(expense);
    batchStartingCapital.textContent = formatMoney(startingCapital);
    batchCapitalAfterCost.textContent = formatMoney(capitalAfterCost);
    batchCapitalCostStatus.textContent = capitalAfterCost >= 0
        ? `${formatMoney(capitalAfterCost)} ETB remaining after purchase`
        : `${formatMoney(Math.abs(capitalAfterCost))} ETB over starting capital`;
    batchProjectedCapital.textContent = formatMoney(startingCapital + netProfit);
    saveBatchCalculationButton.disabled = false;
}

function addBatchItem(prefill = {}) {
    batchRowCount += 1;
    const row = document.createElement('div');
    row.className = 'batch-item-row';

    const fields = [
        { name: 'itemId', label: 'Registered item', type: 'select', required: true },
        { name: 'buyingPrice', label: 'Buying price (ETB)', type: 'number', placeholder: 'Select an item', required: true },
        { name: 'sellingPrice', label: 'Selling price (ETB)', type: 'number', placeholder: '0.00', required: true },
        { name: 'quantity', label: 'Quantity', type: 'number', placeholder: '1', required: true },
        { name: 'expense', label: 'Additional expense (ETB per row)', type: 'number', placeholder: '0.00', required: false }
    ];

    for (const field of fields) {
        const group = document.createElement('div');
        group.className = 'form-group';
        const inputId = `batch-${field.name}-${batchRowCount}`;
        const label = document.createElement('label');
        label.htmlFor = inputId;
        label.textContent = field.label;
        const input = field.type === 'select'
            ? document.createElement('select')
            : document.createElement('input');
        input.id = inputId;
        input.dataset.field = field.name;
        input.required = field.required;
        if (field.type === 'number') {
            input.type = 'number';
            input.placeholder = field.placeholder;
            input.min = '0';
            input.step = field.name === 'quantity' ? '1' : '0.01';
            if (field.name === 'quantity') {
                input.min = '1';
                input.max = '1000000';
                input.value = prefill.quantity !== undefined ? String(prefill.quantity) : '1';
            } else if (field.name === 'expense') {
                input.value = prefill.expense !== undefined ? String(prefill.expense) : '0';
            } else if (field.name === 'buyingPrice') {
                input.readOnly = true;
            } else if (prefill[field.name] !== undefined) {
                input.value = String(prefill[field.name]);
            }
        }
        group.append(label, input);
        row.append(group);
    }

    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.className = 'delete-btn batch-remove';
    removeButton.dataset.removeBatchItem = 'true';
    removeButton.setAttribute('aria-label', `Remove item ${batchRowCount}`);
    removeButton.textContent = 'Remove';
    row.append(removeButton);
    batchItemsContainer.append(row);
    syncBatchRowWithInventory(row, prefill.itemId);
    return row;
}

function syncBatchRowWithInventory(row, preferredItemId) {
    const itemSelect = row.querySelector('[data-field="itemId"]');
    const buyingPriceInput = row.querySelector('[data-field="buyingPrice"]');
    const selectedItemId = preferredItemId || itemSelect.value;
    const hasSelectedItem = items.some((item) => item._id === selectedItemId);
    if (selectedItemId && !hasSelectedItem) {
        invalidateBatchCalculation();
    }
    itemSelect.replaceChildren(new Option('Choose a registered item', ''));
    for (const item of items) {
        itemSelect.add(new Option(`${item.itemName} — ${formatMoney(item.buyingPrice)} ETB`, item._id));
    }

    if (hasSelectedItem) {
        itemSelect.value = selectedItemId;
    } else {
        itemSelect.value = '';
    }

    const selectedItem = items.find((item) => item._id === itemSelect.value);
    buyingPriceInput.value = selectedItem ? formatMoney(selectedItem.buyingPrice) : '';
}

function updateBatchInventory() {
    const hasItems = items.length > 0;
    batchEmptyInventory.classList.toggle('hidden', hasItems);
    batchForm.classList.toggle('hidden', !hasItems);
    quickCalculation.classList.toggle('hidden', !hasItems);
    if (!hasItems) {
        batchItemsContainer.replaceChildren();
        invalidateBatchCalculation();
        return;
    }

    const rows = Array.from(batchItemsContainer.querySelectorAll('.batch-item-row'));
    if (rows.length === 0) {
        addBatchItem();
    } else {
        rows.forEach((row) => syncBatchRowWithInventory(row));
    }
}

function sendRegistrationEntryToCalculator() {
    navigateToHash('#owner-batch');
    const itemSelect = batchItemsContainer.querySelector('[data-field="itemId"]');
    if (itemSelect) {
        itemSelect.focus();
    } else {
        registerFromBatchButton.focus();
    }
}

async function loadItems(preferredItemId, role = currentRole) {
    const loadedItems = await requestJson(`/api/items?role=${encodeURIComponent(role)}`);
    if (role !== currentRole) {
        return;
    }
    items = loadedItems;
    renderItems(preferredItemId);
}

async function loadCalculations(role = currentRole) {
    const calculationEntries = await requestJson(`/api/calculations?role=${encodeURIComponent(role)}`);
    if (role !== currentRole) {
        return;
    }
    renderCalculations(calculationEntries);
}

async function loadCapital() {
    const result = await requestJson('/api/capital');
    if (currentRole !== 'owner') {
        return;
    }
    startingCapital = Number(result.startingCapital);
    startingCapitalInput.value = formatMoney(startingCapital);
    renderCapitalSummary();
    if (currentBatchCalculation) {
        renderBatchCalculation();
    }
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

function showSellerCalculation(netProfit, buyingPrice, sellingPrice, expense) {
    const outcome = netProfit > 0 ? 'Profit' : netProfit < 0 ? 'Loss' : 'Break-even';
    sellerResultBox.classList.remove('hidden', 'profit-positive', 'profit-negative', 'profit-even');
    sellerResultBox.classList.add(netProfit > 0 ? 'profit-positive' : netProfit < 0 ? 'profit-negative' : 'profit-even');
    sellerResultLabel.textContent = outcome;
    sellerNetProfitOutput.textContent = `${netProfit > 0 ? '+' : ''}${formatMoney(netProfit)}`;
    sellerResultFormula.textContent =
        `${formatMoney(sellingPrice)} − (${formatMoney(buyingPrice)} + ${formatMoney(expense)})`;
}

loginModeButton.addEventListener('click', () => setAuthMode('login'));
registerModeButton.addEventListener('click', () => setAuthMode('register'));

authForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    setAuthMessage('');
    authSubmit.disabled = true;

    const mode = authMode;
    const requestBody = {
        username: authUsernameInput.value.trim(),
        password: authPasswordInput.value.trim()
    };
    if (mode === 'register') {
        requestBody.email = authEmailInput.value.trim();
    }

    try {
        const result = await requestJson(`/api/auth/${mode}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestBody)
        });
        if (!result.token || !result.user || !result.user.username) {
            throw new Error('The server returned an invalid authentication response.');
        }

        authToken = result.token;
        localStorage.setItem(authTokenKey, authToken);
        authForm.reset();
        setAuthMode('login');
        showDashboard(result.user, true);
        setNotice(`Welcome, ${result.user.username}. Choose your workspace to continue.`);
    } catch (error) {
        setAuthMessage(error.message);
    } finally {
        authSubmit.disabled = false;
    }
});

logoutButton.addEventListener('click', () => {
    authToken = null;
    localStorage.removeItem(authTokenKey);
    clearDashboardData();
    setAuthMode('login');
    showAuth('You have logged out.', false);
    authUsernameInput.focus();
});

chooseOwnerRoleButton.addEventListener('click', () => navigateToHash('#owner'));
chooseSellerRoleButton.addEventListener('click', () => navigateToHash('#seller'));
switchRoleButton.addEventListener('click', () => navigateToHash('#choose-role'));
registrationViewButton.addEventListener('click', () => navigateToHash('#owner'));
batchViewButton.addEventListener('click', () => navigateToHash('#owner-batch'));
window.addEventListener('hashchange', () => {
    if (!authToken || dashboardView.classList.contains('hidden')) {
        return;
    }
    const route = routeForHash(location.hash);
    if (location.hash !== route.hash) {
        history.replaceState(null, '', `${location.pathname}${location.search}${route.hash}`);
    }
    applyWorkspaceHash(route.hash);
});

calculateItemEntryButton.addEventListener('click', sendRegistrationEntryToCalculator);

addBatchItemButton.addEventListener('click', () => {
    const row = addBatchItem();
    invalidateBatchCalculation();
    row.querySelector('[data-field="itemId"]').focus();
});

batchItemsContainer.addEventListener('input', invalidateBatchCalculation);
batchItemsContainer.addEventListener('change', (event) => {
    if (event.target.matches('[data-field="itemId"]')) {
        const row = event.target.closest('.batch-item-row');
        syncBatchRowWithInventory(row);
        const item = items.find((registeredItem) => registeredItem._id === event.target.value);
        row.querySelector('[data-field="sellingPrice"]').value = item && item.sellingPrice !== undefined
            ? formatMoney(item.sellingPrice)
            : '';
    }
    invalidateBatchCalculation();
});

registerFromBatchButton.addEventListener('click', () => navigateToHash('#owner'));

batchItemsContainer.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-remove-batch-item]');
    if (!button) {
        return;
    }

    const rows = batchItemsContainer.querySelectorAll('.batch-item-row');
    const row = button.closest('.batch-item-row');
    if (rows.length === 1) {
        row.querySelector('[data-field="itemId"]').value = '';
        row.querySelector('[data-field="buyingPrice"]').value = '';
        row.querySelector('[data-field="sellingPrice"]').value = '';
        row.querySelector('[data-field="quantity"]').value = '1';
        row.querySelector('[data-field="expense"]').value = '0';
    } else {
        row.remove();
    }
    invalidateBatchCalculation();
});

batchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const rows = Array.from(batchItemsContainer.querySelectorAll('.batch-item-row'));
    const entries = [];
    for (const row of rows) {
        const itemSelect = row.querySelector('[data-field="itemId"]');
        const buyingInput = row.querySelector('[data-field="buyingPrice"]');
        const sellingInput = row.querySelector('[data-field="sellingPrice"]');
        const quantityInput = row.querySelector('[data-field="quantity"]');
        const expenseInput = row.querySelector('[data-field="expense"]');
        const item = items.find((registeredItem) => registeredItem._id === itemSelect.value);
        const entry = {
            itemId: itemSelect.value,
            itemName: item ? item.itemName : '',
            buyingPrice: item ? Number(item.buyingPrice) : Number.NaN,
            sellingPrice: Number(sellingInput.value),
            quantity: Number(quantityInput.value),
            expense: expenseInput.value.trim() ? Number(expenseInput.value) : 0
        };

        if (!entry.itemId || !buyingInput.value.trim() || !sellingInput.value.trim() ||
            !Number.isFinite(entry.buyingPrice) || entry.buyingPrice < 0 ||
            !Number.isFinite(entry.sellingPrice) || entry.sellingPrice < 0 ||
            !Number.isSafeInteger(entry.quantity) || entry.quantity < 1 || entry.quantity > 1000000 ||
            !Number.isFinite(entry.expense) || entry.expense < 0) {
            setNotice('Select a registered item and enter valid selling price, quantity, and expense values for every row.', true);
            const invalidInput = !entry.itemId ? itemSelect
                : !sellingInput.value.trim() || !Number.isFinite(entry.sellingPrice) || entry.sellingPrice < 0
                    ? sellingInput
                    : !Number.isSafeInteger(entry.quantity) || entry.quantity < 1 || entry.quantity > 1000000
                        ? quantityInput
                        : expenseInput;
            invalidInput.focus();
            return;
        }
        entries.push(entry);
    }

    const totals = entries.reduce((result, entry) => ({
        buyingCost: result.buyingCost + entry.buyingPrice * entry.quantity,
        sellingRevenue: result.sellingRevenue + entry.sellingPrice * entry.quantity,
        expense: result.expense + entry.expense
    }), { buyingCost: 0, sellingRevenue: 0, expense: 0 });
    const netProfit = totals.sellingRevenue - totals.buyingCost - totals.expense;
    if (![totals.buyingCost, totals.sellingRevenue, totals.expense, netProfit].every(Number.isFinite)) {
        setNotice('The supplied amounts are too large to calculate.', true);
        return;
    }

    currentBatchCalculation = { items: entries, ...totals, netProfit };
    renderBatchCalculation();
    setNotice('');
});

saveBatchCalculationButton.addEventListener('click', async () => {
    if (!currentBatchCalculation) {
        return;
    }

    saveBatchCalculationButton.disabled = true;
    try {
        await requestJson('/api/calculations/batch', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ role: 'owner', items: currentBatchCalculation.items })
        });
        currentBatchCalculation = null;
    } catch (error) {
        saveBatchCalculationButton.disabled = false;
        setNotice(error.message, true);
        return;
    }

    try {
        await loadCalculations();
        setNotice('Calculation summary saved to history.');
    } catch (error) {
        setNotice(`Calculation saved, but history could not be refreshed: ${error.message}`, true);
    }
});

capitalForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const value = Number(startingCapitalInput.value);
    if (!startingCapitalInput.value.trim() || !Number.isFinite(value) || value < 0) {
        setNotice('Enter a valid non-negative starting capital amount.', true);
        startingCapitalInput.focus();
        return;
    }

    saveCapitalButton.disabled = true;
    try {
        const result = await requestJson('/api/capital', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ startingCapital: value })
        });
        startingCapital = Number(result.startingCapital);
        startingCapitalInput.value = formatMoney(startingCapital);
        renderCapitalSummary();
        if (currentBatchCalculation) {
            renderBatchCalculation();
        }
        setNotice('Starting capital saved.');
    } catch (error) {
        setNotice(error.message, true);
    } finally {
        saveCapitalButton.disabled = false;
    }
});

itemForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const itemName = itemNameInput.value.trim();
    const buyingPriceValue = buyingPriceInput.value.trim();
    const buyingPrice = Number(buyingPriceValue);
    const sellingPriceValue = ownerSellingPriceInput.value.trim();
    const sellingPrice = Number(sellingPriceValue);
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

    if (!sellingPriceValue || !Number.isFinite(sellingPrice) || sellingPrice < 0) {
        setNotice('sellingPrice: Enter a valid non-negative number. Decimal prices are supported.', true);
        ownerSellingPriceInput.focus();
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
                role: 'owner',
                itemName,
                buyingPrice,
                sellingPrice,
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

sellerItemForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const itemName = sellerItemNameInput.value.trim();
    const buyingPriceValue = sellerBuyingPriceInput.value.trim();
    const buyingPrice = Number(buyingPriceValue);
    const sellingPriceValue = sellerSellingPriceInput.value.trim();
    const sellingPrice = Number(sellingPriceValue);
    const purchaseDate = sellerPurchaseDateInput.value;

    if (!itemName) {
        setNotice('Enter an item name.', true);
        sellerItemNameInput.focus();
        return;
    }
    if (!buyingPriceValue || !Number.isFinite(buyingPrice) || buyingPrice < 0) {
        setNotice('Enter a valid non-negative price taken from the owner.', true);
        sellerBuyingPriceInput.focus();
        return;
    }
    if (!sellingPriceValue || !Number.isFinite(sellingPrice) || sellingPrice < 0) {
        setNotice('Enter a valid non-negative expected selling price.', true);
        sellerSellingPriceInput.focus();
        return;
    }

    const parsedPurchaseDate = new Date(`${purchaseDate}T00:00:00.000Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(purchaseDate) ||
        Number.isNaN(parsedPurchaseDate.getTime()) ||
        parsedPurchaseDate.toISOString().slice(0, 10) !== purchaseDate) {
        setNotice('Choose a valid date taken.', true);
        sellerPurchaseDateInput.focus();
        return;
    }

    try {
        const savedItem = await requestJson('/api/items', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                role: 'seller',
                itemName,
                buyingPrice,
                sellingPrice,
                purchaseDate
            })
        });
        sellerItemForm.reset();
        sellerPurchaseDateInput.value = localDateString();
        await loadItems(savedItem._id, 'seller');
        setNotice('Seller item registered successfully.');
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
        await requestJson(`/api/items/${encodeURIComponent(button.dataset.itemId)}?role=owner`, { method: 'DELETE' });
        await loadItems();
        setNotice('Item deleted. Previously saved calculations are kept in history.');
    } catch (error) {
        button.disabled = false;
        setNotice(error.message, true);
    }
});

sellerItemsTableBody.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-item-id]');
    if (!button) {
        return;
    }

    button.disabled = true;
    try {
        await requestJson(
            `/api/items/${encodeURIComponent(button.dataset.itemId)}?role=seller`,
            { method: 'DELETE' }
        );
        await loadItems(undefined, 'seller');
        setNotice('Seller item deleted. Saved sales remain in history.');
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
        role: 'owner',
        itemId: item._id,
        sellingPrice,
        expense
    };
    showCalculation(netProfit, item.buyingPrice, sellingPrice, expense);
    saveCalculationButton.disabled = false;
    setNotice('');
});

sellerCalculationItemSelect.addEventListener('change', () => updateSellerSelectedItemPrice(true));

sellerCalculationForm.addEventListener('input', (event) => {
    if (event.target !== sellerCalculationItemSelect) {
        invalidateCalculation();
    }
});

sellerCalculationForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const item = items.find((entry) => entry._id === sellerCalculationItemSelect.value);
    if (!item) {
        setNotice('Choose one of your registered seller items before calculating.', true);
        sellerCalculationItemSelect.focus();
        return;
    }

    const sellingPrice = Number(sellerCalculationSellingPriceInput.value);
    const expense = Number(sellerCalculationExpenseInput.value);
    if (!Number.isFinite(sellingPrice) || sellingPrice < 0 ||
        !Number.isFinite(expense) || expense < 0) {
        setNotice('Enter valid non-negative selling prices and expenses.', true);
        return;
    }

    const netProfit = sellingPrice - (item.buyingPrice + expense);
    currentCalculation = {
        role: 'seller',
        itemId: item._id,
        sellingPrice,
        expense
    };
    showSellerCalculation(netProfit, item.buyingPrice, sellingPrice, expense);
    saveSellerCalculationButton.disabled = false;
    setNotice('');
});

async function saveCalculationResult(role, button, successMessage) {
    if (!currentCalculation || currentCalculation.role !== role) {
        return;
    }

    button.disabled = true;
    try {
        await requestJson('/api/calculations', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(currentCalculation)
        });
        currentCalculation = null;
    } catch (error) {
        button.disabled = false;
        setNotice(error.message, true);
        return;
    }

    try {
        await loadCalculations(role);
        setNotice(successMessage);
    } catch (error) {
        setNotice(`Calculation saved, but history could not be refreshed: ${error.message}`, true);
    }
}

saveCalculationButton.addEventListener('click', () =>
    saveCalculationResult('owner', saveCalculationButton, 'Calculation saved to history.'));
saveSellerCalculationButton.addEventListener('click', () =>
    saveCalculationResult('seller', saveSellerCalculationButton, 'Sale saved to seller history.'));

async function restoreSession() {
    purchaseDateInput.value = localDateString();
    sellerPurchaseDateInput.value = localDateString();
    if (!authToken) {
        showAuth();
        return;
    }

    try {
        const result = await requestJson('/api/auth/me');
        showDashboard(result.user);
    } catch (error) {
        if (authToken) {
            showAuth(`Unable to verify your session. ${error.message}`);
        }
        return;
    }
}

setAuthMode('login');
restoreSession();
