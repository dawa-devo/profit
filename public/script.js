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
const fingerprintLoginButton = document.getElementById('fingerprintLoginButton');
const fingerprintLoginMessage = document.getElementById('fingerprintLoginMessage');
const authTabs = document.querySelector('.auth-tabs');
const forgotPasswordButton = document.getElementById('forgotPasswordButton');
const forgotPasswordPanel = document.getElementById('forgotPasswordPanel');
const forgotPasswordForm = document.getElementById('forgotPasswordForm');
const forgotPasswordEmail = document.getElementById('forgotPasswordEmail');
const forgotPasswordSubmit = document.getElementById('forgotPasswordSubmit');
const backToLoginFromForgotButton = document.getElementById('backToLoginFromForgot');
const resetPasswordPanel = document.getElementById('resetPasswordPanel');
const resetPasswordForm = document.getElementById('resetPasswordForm');
const newPasswordInput = document.getElementById('newPassword');
const confirmPasswordInput = document.getElementById('confirmPassword');
const resetPasswordSubmit = document.getElementById('resetPasswordSubmit');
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
const adminDashboardButton = document.getElementById('adminDashboardButton');
const adminView = document.getElementById('adminView');
const backToWorkspaceButton = document.getElementById('backToWorkspaceButton');
const adminTotalUsers = document.getElementById('adminTotalUsers');
const adminBusinessOwners = document.getElementById('adminBusinessOwners');
const adminSellers = document.getElementById('adminSellers');
const adminActiveUsers = document.getElementById('adminActiveUsers');
const adminUserFilters = document.getElementById('adminUserFilters');
const adminUserSearch = document.getElementById('adminUserSearch');
const adminRoleFilter = document.getElementById('adminRoleFilter');
const adminUsersMessage = document.getElementById('adminUsersMessage');
const adminUsersTableBody = document.getElementById('adminUsersTableBody');
const adminPageSummary = document.getElementById('adminPageSummary');
const adminPreviousPage = document.getElementById('adminPreviousPage');
const adminNextPage = document.getElementById('adminNextPage');
const adminActivityDialog = document.getElementById('adminActivityDialog');
const adminActivityHeading = document.getElementById('activityDialogHeading');
const adminActivityMessage = document.getElementById('adminActivityMessage');
const adminActivityDetails = document.getElementById('adminActivityDetails');
const closeAdminActivityButton = document.getElementById('closeAdminActivityButton');
const capitalCard = document.getElementById('capitalCard');
const registrationCard = document.getElementById('registrationCard');
const batchCard = document.getElementById('batchCard');
const historyCard = document.getElementById('historyCard');
const currentUsername = document.getElementById('currentUsername');
const logoutButton = document.getElementById('logoutButton');
const enableFingerprintButton = document.getElementById('enableFingerprintButton');
const fingerprintWorkspaceMessage = document.getElementById('fingerprintWorkspaceMessage');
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
const ownerUnitProfitPreview = document.getElementById('ownerUnitProfitPreview');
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
const sellerRegistrationRows = document.getElementById('sellerRegistrationRows');
const addSellerItemRowButton = document.getElementById('addSellerItemRow');
const sellerItemsTableBody = document.getElementById('sellerItemsTableBody');
const sellerEmptyItems = document.getElementById('sellerEmptyItems');
const sellerCalculationForm = document.getElementById('sellerCalculationForm');
const sellerCalculationEmpty = document.getElementById('sellerCalculationEmpty');
const sellerCalculationItemsContainer = document.getElementById('sellerCalculationItems');
const sellerRegistrationPromptButton = document.getElementById('sellerRegistrationPromptButton');
const sellerResultBox = document.getElementById('sellerResultBox');
const sellerProfitBadge = document.getElementById('sellerProfitBadge');
const sellerResultLabel = document.getElementById('sellerResultLabel');
const sellerNetProfitOutput = document.getElementById('sellerNetProfit');
const sellerTotalBuyingCost = document.getElementById('sellerTotalBuyingCost');
const sellerTotalSellingRevenue = document.getElementById('sellerTotalSellingRevenue');
const sellerTotalExpenses = document.getElementById('sellerTotalExpenses');
const saveSellerCalculationButton = document.getElementById('saveSellerCalculation');
const sellerCalculationsTableBody = document.getElementById('sellerCalculationsTableBody');
const sellerEmptyCalculations = document.getElementById('sellerEmptyCalculations');
const notice = document.getElementById('notice');

const authTokenKey = 'profitCalculatorAuthToken';
let authToken = localStorage.getItem(authTokenKey);
let authMode = 'login';
let currentUser = null;
let workspaceHashBeforeAdmin = '#choose-role';
let adminCurrentPage = 1;
let adminTotalPages = 0;
const webAuthnSupported = Boolean(window.PublicKeyCredential && navigator.credentials);
const pendingResetToken = new URLSearchParams(location.search).get('resetToken');
let currentRole = null;
let items = [];
let calculations = [];
let startingCapital = 0;
let currentCalculation = null;
let currentBatchCalculation = null;
let currentSellerBatchCalculation = null;
let batchRowCount = 0;
let sellerRegistrationRowCount = 0;

function formatMoney(value) {
    return Number(value).toFixed(2);
}

function updateOwnerUnitProfitPreview() {
    const buyingPriceValue = buyingPriceInput.value.trim();
    const sellingPriceValue = ownerSellingPriceInput.value.trim();
    const buyingPrice = Number(buyingPriceValue);
    const sellingPrice = Number(sellingPriceValue);
    const hasValidPrices = buyingPriceValue && sellingPriceValue &&
        Number.isFinite(buyingPrice) && buyingPrice >= 0 &&
        Number.isFinite(sellingPrice) && sellingPrice >= 0;

    ownerUnitProfitPreview.classList.toggle('hidden', !hasValidPrices);
    if (hasValidPrices) {
        ownerUnitProfitPreview.textContent =
            `Est. profit / unit: ETB ${formatMoney(sellingPrice - buyingPrice)}`;
    } else {
        ownerUnitProfitPreview.textContent = '';
    }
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

function setWebAuthnMessage(element, message) {
    element.textContent = message;
    element.classList.toggle('hidden', !message);
}

function base64UrlToBytes(value) {
    const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64 + '='.repeat((4 - base64.length % 4) % 4));
    return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function bytesToBase64Url(value) {
    const bytes = new Uint8Array(value);
    let binary = '';
    for (const byte of bytes) {
        binary += String.fromCharCode(byte);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function prepareCredentialOptions(options) {
    const publicKey = { ...options, challenge: base64UrlToBytes(options.challenge) };
    if (publicKey.user) {
        publicKey.user = { ...publicKey.user, id: base64UrlToBytes(publicKey.user.id) };
    }
    for (const credential of publicKey.allowCredentials || publicKey.excludeCredentials || []) {
        credential.id = base64UrlToBytes(credential.id);
    }
    return publicKey;
}

function serializeCredential(credential) {
    const response = {
        clientDataJSON: bytesToBase64Url(credential.response.clientDataJSON)
    };
    if (credential.response.attestationObject) {
        response.attestationObject = bytesToBase64Url(credential.response.attestationObject);
        response.transports = credential.response.getTransports
            ? credential.response.getTransports()
            : [];
    } else {
        response.authenticatorData = bytesToBase64Url(credential.response.authenticatorData);
        response.signature = bytesToBase64Url(credential.response.signature);
        response.userHandle = credential.response.userHandle
            ? bytesToBase64Url(credential.response.userHandle)
            : null;
    }
    return {
        id: credential.id,
        rawId: bytesToBase64Url(credential.rawId),
        type: credential.type,
        response
    };
}

function applyAuthenticationResult(result) {
    if (!result.token || !result.user || !result.user.username) {
        throw new Error('The server returned an invalid authentication response.');
    }
    authToken = result.token;
    localStorage.setItem(authTokenKey, authToken);
    authForm.reset();
    setAuthMode('login');
    showDashboard(result.user, true);
    setNotice(`Welcome, ${result.user.username}. Choose your workspace to continue.`);
}

function setAuthMode(mode) {
    authMode = mode;
    const isRegistering = mode === 'register';
    authTabs.classList.remove('hidden');
    authForm.classList.remove('hidden');
    forgotPasswordPanel.classList.add('hidden');
    resetPasswordPanel.classList.add('hidden');
    forgotPasswordButton.classList.toggle('hidden', isRegistering);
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
    fingerprintLoginButton.classList.toggle('hidden', !webAuthnSupported || isRegistering);
    setWebAuthnMessage(fingerprintLoginMessage,
        webAuthnSupported ? '' : 'Fingerprint sign-in is not available in this browser. You can still log in with your password.');
    setAuthMessage('');
}

function showForgotPassword() {
    authTabs.classList.add('hidden');
    authForm.classList.add('hidden');
    forgotPasswordButton.classList.add('hidden');
    forgotPasswordPanel.classList.remove('hidden');
    resetPasswordPanel.classList.add('hidden');
    fingerprintLoginButton.classList.add('hidden');
    setWebAuthnMessage(fingerprintLoginMessage, '');
    authHeading.textContent = 'Forgot Password?';
    authDescription.textContent = 'Recover access to your account.';
    setAuthMessage('');
}

function showResetPassword() {
    authTabs.classList.add('hidden');
    authForm.classList.add('hidden');
    forgotPasswordButton.classList.add('hidden');
    forgotPasswordPanel.classList.add('hidden');
    resetPasswordPanel.classList.remove('hidden');
    fingerprintLoginButton.classList.add('hidden');
    setWebAuthnMessage(fingerprintLoginMessage, '');
    authHeading.textContent = 'Reset Password';
    authDescription.textContent = 'Set a new password for your account.';
    setAuthMessage('');
}

function showAuth(message = '') {
    authView.classList.remove('hidden');
    dashboardView.classList.add('hidden');
    sessionControls.classList.add('hidden');
    setAuthMessage(message);
}

function routeForHash(hash) {
    if (hash === '#admin') {
        return { role: 'admin', ownerView: 'register', hash: '#admin' };
    }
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
    currentUser = user;
    authView.classList.add('hidden');
    dashboardView.classList.remove('hidden');
    sessionControls.classList.remove('hidden');
    adminDashboardButton.classList.toggle('hidden', user.isAdmin !== true);
    enableFingerprintButton.classList.toggle('hidden', !webAuthnSupported);
    setWebAuthnMessage(fingerprintWorkspaceMessage,
        webAuthnSupported ? '' : 'Fingerprint login is not available in this browser.');
    currentUsername.textContent = user.username;
    const requestedHash = forceRoleSelector ? '#choose-role' : location.hash;
    const requestedRoute = routeForHash(requestedHash);
    const route = requestedRoute.role === 'admin' && user.isAdmin !== true
        ? routeForHash('#choose-role')
        : requestedRoute;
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
    let route = routeForHash(hash);
    if (route.role === 'admin' && (!currentUser || currentUser.isAdmin !== true)) {
        route = routeForHash('#choose-role');
    }
    const enteringAdmin = route.role === 'admin' && adminView.classList.contains('hidden');
    const roleChanged = route.role !== 'admin' && route.role !== currentRole;
    if (roleChanged) {
        clearRoleData();
        currentRole = route.role;
    }

    roleSelectorView.classList.toggle('hidden', route.role !== null);
    adminView.classList.toggle('hidden', route.role !== 'admin');
    ownerWorkspace.classList.toggle('hidden', route.role !== 'owner');
    sellerWorkspace.classList.toggle('hidden', route.role !== 'seller');
    ownerNavigation.classList.toggle('hidden', route.role !== 'owner');
    switchRoleButton.classList.toggle('hidden', route.role === null || route.role === 'admin');
    if (route.role === 'owner') {
        setOwnerView(route.ownerView);
    }

    if (enteringAdmin) {
        loadAdminDashboard(1);
    }

    if (roleChanged && route.role) {
        loadRoleData(route.role);
    }
}

function navigateToHash(hash) {
    if (hash === '#admin' && location.hash !== '#admin') {
        const currentRoute = routeForHash(location.hash);
        workspaceHashBeforeAdmin = currentRoute.role === 'admin' ? '#choose-role' : currentRoute.hash;
    }
    applyWorkspaceHash(hash);
    if (location.hash !== hash) {
        location.hash = hash;
    }
}

function clearRoleData() {
    items = [];
    calculations = [];
    currentCalculation = null;
    invalidateCalculation();
    invalidateBatchCalculation();
    batchItemsContainer.replaceChildren();
    batchRowCount = 0;
    updateBatchInventory();
    itemForm.reset();
    sellerItemForm.reset();
    sellerRegistrationRows.replaceChildren();
    sellerRegistrationRowCount = 0;
    addSellerRegistrationRow();
    calculationForm.reset();
    sellerCalculationForm.reset();
    purchaseDateInput.value = localDateString();
    itemsTableBody.replaceChildren();
    sellerItemsTableBody.replaceChildren();
    calculationsTableBody.replaceChildren();
    sellerCalculationsTableBody.replaceChildren();
    sellerCalculationItemsContainer.replaceChildren();
    sellerCalculationEmpty.classList.remove('hidden');
    sellerCalculationForm.classList.add('hidden');
    emptyItems.classList.remove('hidden');
    sellerEmptyItems.classList.remove('hidden');
    emptyCalculations.classList.remove('hidden');
    sellerEmptyCalculations.classList.remove('hidden');
    calculationItemSelect.replaceChildren(new Option('Choose an item', ''));
    calculationBuyingPriceInput.value = '';
    resultBox.classList.add('hidden');
    saveCalculationButton.disabled = true;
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
    currentUser = null;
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

function formatAdminDate(value) {
    if (!value) return 'Not available';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? 'Not available' : date.toLocaleString();
}

function workspaceRoleLabel(role) {
    if (role === 'business-owner') return 'Business Owner';
    if (role === 'seller') return 'Seller';
    if (role === 'both') return 'Both';
    return 'Not set';
}

function createAdminCell(value) {
    const cell = document.createElement('td');
    cell.textContent = value;
    return cell;
}

function renderAdminUsers(data) {
    const fragment = document.createDocumentFragment();
    for (const user of data.users) {
        const row = document.createElement('tr');
        row.append(
            createAdminCell(user.username),
            createAdminCell(user.email)
        );
        const roleCell = document.createElement('td');
        const roleBadge = document.createElement('span');
        roleBadge.className = 'admin-role-badge';
        roleBadge.textContent = workspaceRoleLabel(user.workspaceRole);
        roleCell.append(roleBadge);
        row.append(
            roleCell,
            createAdminCell(user.hasPasskey ? 'Yes' : 'No'),
            createAdminCell(`${user.activitySummary.calculations} calculations / ${user.activitySummary.items} items`),
            createAdminCell(formatAdminDate(user.lastActiveAt)),
            createAdminCell(formatAdminDate(user.createdAt))
        );
        const activityCell = document.createElement('td');
        const activityButton = document.createElement('button');
        activityButton.type = 'button';
        activityButton.className = 'button button-outline admin-activity-button';
        activityButton.textContent = 'View Activity';
        activityButton.addEventListener('click', () => showAdminActivity(user.id));
        activityCell.append(activityButton);
        row.append(activityCell);
        fragment.append(row);
    }
    adminUsersTableBody.replaceChildren(fragment);
    const total = data.pagination.total;
    const first = total === 0 ? 0 : (data.pagination.page - 1) * data.pagination.limit + 1;
    const last = Math.min(data.pagination.page * data.pagination.limit, total);
    adminPageSummary.textContent = total
        ? `Showing ${first}–${last} of ${total} users`
        : 'No users found.';
    adminCurrentPage = data.pagination.page;
    adminTotalPages = data.pagination.totalPages;
    adminPreviousPage.disabled = adminCurrentPage <= 1;
    adminNextPage.disabled = adminTotalPages === 0 || adminCurrentPage >= adminTotalPages;
    adminUsersMessage.textContent = '';
}

async function loadAdminUsers(page = 1) {
    const params = new URLSearchParams({
        search: adminUserSearch.value.trim(),
        role: adminRoleFilter.value,
        page: String(page),
        limit: '25'
    });
    adminUsersMessage.textContent = 'Loading users…';
    try {
        const data = await requestJson(`/api/admin/users?${params.toString()}`);
        renderAdminUsers(data);
    } catch (error) {
        adminUsersMessage.textContent = error.message;
    }
}

async function loadAdminDashboard(page = 1) {
    adminUsersMessage.textContent = 'Loading dashboard…';
    try {
        const [overview, users] = await Promise.all([
            requestJson('/api/admin/overview'),
            requestJson(`/api/admin/users?${new URLSearchParams({
                search: adminUserSearch.value.trim(),
                role: adminRoleFilter.value,
                page: String(page),
                limit: '25'
            }).toString()}`)
        ]);
        adminTotalUsers.textContent = String(overview.totalUsers);
        adminBusinessOwners.textContent = String(overview.businessOwners);
        adminSellers.textContent = String(overview.sellers);
        adminActiveUsers.textContent = String(overview.activeUsers24h);
        renderAdminUsers(users);
    } catch (error) {
        adminUsersMessage.textContent = error.message;
    }
}

function appendActivityDetail(label, value) {
    const term = document.createElement('dt');
    term.textContent = label;
    const description = document.createElement('dd');
    description.textContent = value;
    adminActivityDetails.append(term, description);
}

async function showAdminActivity(userId) {
    adminActivityDetails.replaceChildren();
    adminActivityHeading.textContent = 'User Activity';
    adminActivityMessage.textContent = 'Loading activity…';
    if (!adminActivityDialog.open) {
        adminActivityDialog.showModal();
    }
    try {
        const result = await requestJson(`/api/admin/users/${encodeURIComponent(userId)}/activity`);
        adminActivityHeading.textContent = `${result.user.username} Activity`;
        adminActivityMessage.textContent = result.user.email;
        appendActivityDetail('Workspace', workspaceRoleLabel(result.activity.workspaceRole));
        appendActivityDetail('Saved items', String(result.activity.items));
        appendActivityDetail('Saved calculations', String(result.activity.calculations));
        appendActivityDetail('Last registration', formatAdminDate(result.activity.lastRegistrationAt));
        appendActivityDetail('Last calculation', formatAdminDate(result.activity.lastCalculationAt));
        appendActivityDetail('Last active', formatAdminDate(result.activity.lastActiveAt));
        appendActivityDetail('Joined', formatAdminDate(result.user.createdAt));
    } catch (error) {
        adminActivityMessage.textContent = error.message;
    }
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
    invalidateSellerBatchCalculation();
}

function invalidateSellerBatchCalculation() {
    currentSellerBatchCalculation = null;
    sellerResultBox.classList.add('hidden');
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
        sellerItemsTableBody.replaceChildren();
        for (const item of items) {
            const row = document.createElement('tr');
            row.append(
                makeCell(item.itemName),
                makeCell(formatMoney(item.buyingPrice)),
                makeCell(item.sellingPrice === undefined ? '—' : formatMoney(item.sellingPrice)),
                makeCell(String(item.quantity || 1)),
                makeCell(formatDate(item.purchaseDate))
            );
            row.append(makeItemDeleteButton(item._id));
            sellerItemsTableBody.append(row);
        }
        sellerEmptyItems.classList.toggle('hidden', items.length > 0);
        renderSellerCalculationItems();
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

function addSellerRegistrationRow() {
    const row = document.createElement('div');
    row.className = 'seller-registration-row';
    const fields = [
        { name: 'itemName', label: 'Item name / type', type: 'text', placeholder: 'e.g. Coffee', required: true },
        { name: 'buyingPrice', label: 'Price taken (ETB)', type: 'number', placeholder: '0.00', required: true },
        { name: 'sellingPrice', label: 'Expected selling price (ETB)', type: 'number', placeholder: '0.00', required: true },
        { name: 'quantity', label: 'Quantity', type: 'number', placeholder: '1', required: true, value: '1' },
        { name: 'purchaseDate', label: 'Date taken', type: 'date', required: true, value: localDateString() }
    ];

    for (const field of fields) {
        const group = document.createElement('div');
        group.className = 'form-group';
        const label = document.createElement('label');
        label.textContent = field.label;
        const input = document.createElement('input');
        input.type = field.type;
        input.dataset.field = field.name;
        input.required = field.required;
        if (field.type === 'number') {
            input.min = field.name === 'quantity' ? '1' : '0';
            input.step = field.name === 'quantity' ? '1' : '0.01';
        }
        if (field.placeholder) input.placeholder = field.placeholder;
        if (field.value) input.value = field.value;
        label.htmlFor = `seller-${field.name}-${sellerRegistrationRowCount}`;
        input.id = label.htmlFor;
        group.append(label, input);
        row.append(group);
    }

    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.className = 'button button-outline seller-remove-row';
    removeButton.dataset.removeSellerRegistrationRow = '';
    removeButton.textContent = 'Remove';
    removeButton.setAttribute('aria-label', `Remove seller item row ${sellerRegistrationRowCount + 1}`);
    row.append(removeButton);
    sellerRegistrationRowCount += 1;
    sellerRegistrationRows.append(row);
    return row;
}

function renderSellerCalculationItems() {
    sellerCalculationItemsContainer.replaceChildren();
    invalidateSellerBatchCalculation();
    const hasItems = items.length > 0;
    sellerCalculationEmpty.classList.toggle('hidden', hasItems);
    sellerCalculationForm.classList.toggle('hidden', !hasItems);
    if (!hasItems) return;

    for (const item of items) {
        const row = document.createElement('div');
        row.className = 'seller-calculation-row';
        row.dataset.itemId = item._id;
        const identity = document.createElement('div');
        identity.className = 'seller-calculation-identity';
        const name = document.createElement('strong');
        name.textContent = item.itemName;
        const cost = document.createElement('span');
        cost.textContent = `Price taken: ${formatMoney(item.buyingPrice)} ETB`;
        identity.append(name, cost);
        row.append(identity);

        const fields = [
            { name: 'sellingPrice', label: 'Actual selling price (ETB)', value: item.sellingPrice ?? '', min: '0', step: '0.01', required: true },
            { name: 'quantity', label: 'Quantity', value: item.quantity || 1, min: '1', step: '1', required: true },
            { name: 'expense', label: 'Additional expense (ETB)', value: '0', min: '0', step: '0.01', required: true }
        ];
        for (const field of fields) {
            const group = document.createElement('div');
            group.className = 'form-group';
            const label = document.createElement('label');
            const input = document.createElement('input');
            input.type = 'number';
            input.dataset.field = field.name;
            input.value = field.value;
            input.min = field.min;
            input.step = field.step;
            input.required = field.required;
            label.textContent = field.label;
            label.htmlFor = `seller-calc-${field.name}-${item._id}`;
            input.id = label.htmlFor;
            group.append(label, input);
            row.append(group);
        }
        sellerCalculationItemsContainer.append(row);
    }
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

loginModeButton.addEventListener('click', () => setAuthMode('login'));
registerModeButton.addEventListener('click', () => setAuthMode('register'));
forgotPasswordButton.addEventListener('click', showForgotPassword);
backToLoginFromForgotButton.addEventListener('click', () => setAuthMode('login'));

const eyeIcon = '<svg class="eye-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"></path>' +
    '<circle cx="12" cy="12" r="3"></circle></svg>';
const eyeOffIcon = '<svg class="eye-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"></path>' +
    '<path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a15.7 15.7 0 0 1-3 3.8M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10.5 10.5 0 0 0 3-.4"></path>' +
    '</svg>';

document.querySelectorAll('.password-toggle').forEach((toggle) => {
    const input = toggle.previousElementSibling;
    toggle.addEventListener('click', () => {
        const isVisible = input.type === 'text';
        input.type = isVisible ? 'password' : 'text';
        toggle.setAttribute('aria-label', isVisible ? 'Show password' : 'Hide password');
        toggle.setAttribute('aria-pressed', String(!isVisible));
        toggle.innerHTML = isVisible ? eyeIcon : eyeOffIcon;
    });
});

for (const form of [authForm, resetPasswordForm]) {
    form.addEventListener('reset', () => {
        form.querySelectorAll('.password-toggle').forEach((toggle) => {
            const input = toggle.previousElementSibling;
            input.type = 'password';
            toggle.setAttribute('aria-label', 'Show password');
            toggle.setAttribute('aria-pressed', 'false');
            toggle.innerHTML = eyeIcon;
        });
    });
}

fingerprintLoginButton.addEventListener('click', async () => {
    if (!webAuthnSupported) {
        setWebAuthnMessage(fingerprintLoginMessage,
            'Fingerprint sign-in is not available in this browser. You can still log in with your password.');
        return;
    }

    fingerprintLoginButton.disabled = true;
    setWebAuthnMessage(fingerprintLoginMessage, '');
    try {
        const username = authUsernameInput.value.trim();
        const options = await requestJson('/api/auth/webauthn/login-options', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(username ? { username } : {})
        });
        const credential = await navigator.credentials.get({
            publicKey: prepareCredentialOptions(options)
        });
        if (!credential) {
            throw new Error('Fingerprint sign-in was cancelled. You can try again or use your password.');
        }
        const result = await requestJson('/api/auth/webauthn/login-verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ credential: serializeCredential(credential) })
        });
        applyAuthenticationResult(result);
    } catch (error) {
        const message = error.name === 'NotAllowedError'
            ? 'Fingerprint sign-in was cancelled or timed out. You can try again or use your password.'
            : error.message || 'Fingerprint sign-in could not be completed. You can use your password instead.';
        setWebAuthnMessage(fingerprintLoginMessage, message);
    } finally {
        fingerprintLoginButton.disabled = false;
    }
});

enableFingerprintButton.addEventListener('click', async () => {
    if (!webAuthnSupported) {
        setWebAuthnMessage(fingerprintWorkspaceMessage,
            'Fingerprint login is not available in this browser.');
        return;
    }

    enableFingerprintButton.disabled = true;
    setWebAuthnMessage(fingerprintWorkspaceMessage, '');
    try {
        const options = await requestJson('/api/auth/webauthn/register-options', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({})
        });
        const credential = await navigator.credentials.create({
            publicKey: prepareCredentialOptions(options)
        });
        if (!credential) {
            throw new Error('Fingerprint registration was cancelled. You can try again later.');
        }
        const result = await requestJson('/api/auth/webauthn/register-verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                credential: serializeCredential(credential),
                deviceName: 'This device'
            })
        });
        setWebAuthnMessage(fingerprintWorkspaceMessage, result.message);
    } catch (error) {
        const message = error.name === 'NotAllowedError'
            ? 'Fingerprint registration was cancelled or timed out. You can try again later.'
            : error.message || 'Unable to enable fingerprint login. You can try again later.';
        setWebAuthnMessage(fingerprintWorkspaceMessage, message);
    } finally {
        enableFingerprintButton.disabled = false;
    }
});

forgotPasswordForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    forgotPasswordSubmit.disabled = true;
    setAuthMessage('');
    try {
        const result = await requestJson('/api/auth/forgot-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: forgotPasswordEmail.value.trim() })
        });
        setAuthMessage(result.message, false);
        forgotPasswordForm.reset();
    } catch (error) {
        setAuthMessage(error.message);
    } finally {
        forgotPasswordSubmit.disabled = false;
    }
});

resetPasswordForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const newPassword = newPasswordInput.value.trim();
    if (newPassword !== confirmPasswordInput.value.trim()) {
        setAuthMessage('The passwords do not match.');
        confirmPasswordInput.focus();
        return;
    }
    resetPasswordSubmit.disabled = true;
    setAuthMessage('');
    try {
        const result = await requestJson('/api/auth/reset-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: pendingResetToken, newPassword })
        });
        resetPasswordForm.reset();
        history.replaceState(null, '', location.pathname);
        setAuthMode('login');
        showAuth(result.message);
        authUsernameInput.focus();
    } catch (error) {
        setAuthMessage(error.message);
    } finally {
        resetPasswordSubmit.disabled = false;
    }
});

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
        applyAuthenticationResult(result);
    } catch (error) {
        setAuthMessage(error.message);
    } finally {
        authSubmit.disabled = false;
    }
});

logoutButton.addEventListener('click', () => {
    authToken = null;
    currentUser = null;
    localStorage.removeItem(authTokenKey);
    clearDashboardData();
    setAuthMode('login');
    showAuth('You have logged out.', false);
    authUsernameInput.focus();
});

adminDashboardButton.addEventListener('click', () => navigateToHash('#admin'));
backToWorkspaceButton.addEventListener('click', () => navigateToHash(workspaceHashBeforeAdmin));
adminUserFilters.addEventListener('submit', (event) => {
    event.preventDefault();
    loadAdminUsers(1);
});
adminRoleFilter.addEventListener('change', () => loadAdminUsers(1));
adminPreviousPage.addEventListener('click', () => {
    if (adminCurrentPage > 1) loadAdminUsers(adminCurrentPage - 1);
});
adminNextPage.addEventListener('click', () => {
    if (adminCurrentPage < adminTotalPages) loadAdminUsers(adminCurrentPage + 1);
});
closeAdminActivityButton.addEventListener('click', () => adminActivityDialog.close());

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
    if (route.role === 'admin' && (!currentUser || currentUser.isAdmin !== true)) {
        history.replaceState(null, '', `${location.pathname}${location.search}#choose-role`);
        applyWorkspaceHash('#choose-role');
        setNotice('Administrator access is not available for this account.', true);
        return;
    }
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
        updateOwnerUnitProfitPreview();
        purchaseDateInput.value = localDateString();
        await loadItems(savedItem._id);
        setNotice('Item registered successfully.');
    } catch (error) {
        setNotice(error.message, true);
    }
});

buyingPriceInput.addEventListener('input', updateOwnerUnitProfitPreview);
ownerSellingPriceInput.addEventListener('input', updateOwnerUnitProfitPreview);

addSellerItemRowButton.addEventListener('click', () => {
    const row = addSellerRegistrationRow();
    row.querySelector('[data-field="itemName"]').focus();
});

sellerRegistrationRows.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-remove-seller-registration-row]');
    if (!button) return;
    const row = button.closest('.seller-registration-row');
    const rows = sellerRegistrationRows.querySelectorAll('.seller-registration-row');
    if (rows.length === 1) {
        row.querySelectorAll('input').forEach((input) => {
            input.value = input.dataset.field === 'quantity' ? '1'
                : input.dataset.field === 'purchaseDate' ? localDateString() : '';
        });
    } else {
        row.remove();
    }
});

sellerItemForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const rows = Array.from(sellerRegistrationRows.querySelectorAll('.seller-registration-row'));
    const sellerItems = [];
    for (const [index, row] of rows.entries()) {
        const getInput = (field) => row.querySelector(`[data-field="${field}"]`);
        const itemName = getInput('itemName').value.trim();
        const buyingPrice = Number(getInput('buyingPrice').value);
        const sellingPrice = Number(getInput('sellingPrice').value);
        const quantity = Number(getInput('quantity').value);
        const purchaseDate = getInput('purchaseDate').value;
        const parsedPurchaseDate = new Date(`${purchaseDate}T00:00:00.000Z`);
        if (!itemName || itemName.length > 120 || !getInput('buyingPrice').value.trim() ||
            !Number.isFinite(buyingPrice) || buyingPrice < 0 ||
            !getInput('sellingPrice').value.trim() || !Number.isFinite(sellingPrice) || sellingPrice < 0 ||
            !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 1000000 ||
            !/^\d{4}-\d{2}-\d{2}$/.test(purchaseDate) ||
            Number.isNaN(parsedPurchaseDate.getTime()) ||
            parsedPurchaseDate.toISOString().slice(0, 10) !== purchaseDate) {
            setNotice(`Enter a name, valid prices, date, and whole quantity for seller item ${index + 1}.`, true);
            row.querySelector('input:invalid')?.focus();
            return;
        }
        sellerItems.push({ itemName, buyingPrice, sellingPrice, quantity, purchaseDate });
    }
    if (sellerItems.length > 100) {
        setNotice('Register no more than 100 seller items at a time.', true);
        return;
    }

    try {
        const result = await requestJson('/api/items/batch', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ role: 'seller', items: sellerItems })
        });
        sellerItemForm.reset();
        sellerRegistrationRows.replaceChildren();
        sellerRegistrationRowCount = 0;
        addSellerRegistrationRow();
        const lastItem = result.items && result.items[result.items.length - 1];
        await loadItems(lastItem && lastItem._id, 'seller');
        setNotice(`${result.items.length} seller item${result.items.length === 1 ? '' : 's'} registered successfully.`);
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

sellerCalculationForm.addEventListener('input', (event) => {
    invalidateSellerBatchCalculation();
});

sellerCalculationForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const rows = Array.from(sellerCalculationItemsContainer.querySelectorAll('.seller-calculation-row'));
    if (!rows.length) {
        setNotice('Register seller items before calculating.', true);
        return;
    }

    const entries = [];
    for (const [index, row] of rows.entries()) {
        const item = items.find((registeredItem) => registeredItem._id === row.dataset.itemId);
        const sellingInput = row.querySelector('[data-field="sellingPrice"]');
        const quantityInput = row.querySelector('[data-field="quantity"]');
        const expenseInput = row.querySelector('[data-field="expense"]');
        const sellingPrice = Number(sellingInput.value);
        const quantity = Number(quantityInput.value);
        const expense = Number(expenseInput.value);
        if (!item || !sellingInput.value.trim() || !Number.isFinite(sellingPrice) || sellingPrice < 0 ||
            !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 1000000 ||
            !Number.isFinite(expense) || expense < 0) {
            setNotice(`Enter a valid selling price, quantity, and expense for seller item ${index + 1}.`, true);
            const invalidInput = !sellingInput.value.trim() || !Number.isFinite(sellingPrice) || sellingPrice < 0
                ? sellingInput
                : !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 1000000
                    ? quantityInput
                    : expenseInput;
            invalidInput.focus();
            return;
        }
        entries.push({ itemId: item._id, sellingPrice, quantity, expense });
    }

    const totals = entries.reduce((result, entry) => {
        const item = items.find((registeredItem) => registeredItem._id === entry.itemId);
        return {
            buyingCost: result.buyingCost + Number(item.buyingPrice) * entry.quantity,
            sellingRevenue: result.sellingRevenue + entry.sellingPrice * entry.quantity,
            expenses: result.expenses + entry.expense
        };
    }, { buyingCost: 0, sellingRevenue: 0, expenses: 0 });
    const netProfit = totals.sellingRevenue - totals.buyingCost - totals.expenses;
    if (![totals.buyingCost, totals.sellingRevenue, totals.expenses, netProfit].every(Number.isFinite)) {
        setNotice('The supplied amounts are too large to calculate.', true);
        return;
    }

    currentSellerBatchCalculation = { items: entries };
    const status = netProfit > 0 ? 'Profit' : netProfit < 0 ? 'Loss' : 'Break-even';
    sellerProfitBadge.textContent = status;
    sellerProfitBadge.className = `profit-status-badge ${netProfit > 0 ? 'profit' : netProfit < 0 ? 'loss' : 'break-even'}`;
    sellerResultLabel.textContent = `Overall ${status.toLowerCase()} across ${entries.length} registered item${entries.length === 1 ? '' : 's'}`;
    sellerNetProfitOutput.textContent = formatMoney(Math.abs(netProfit));
    sellerTotalBuyingCost.textContent = formatMoney(totals.buyingCost);
    sellerTotalSellingRevenue.textContent = formatMoney(totals.sellingRevenue);
    sellerTotalExpenses.textContent = formatMoney(totals.expenses);
    sellerResultBox.classList.remove('hidden');
    saveSellerCalculationButton.disabled = false;
    setNotice('');
});

sellerRegistrationPromptButton.addEventListener('click', () => {
    document.getElementById('sellerRegistrationHeading').scrollIntoView({ behavior: 'smooth', block: 'start' });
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
saveSellerCalculationButton.addEventListener('click', async () => {
    if (!currentSellerBatchCalculation) return;
    saveSellerCalculationButton.disabled = true;
    try {
        await requestJson('/api/calculations/batch', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ role: 'seller', items: currentSellerBatchCalculation.items })
        });
        currentSellerBatchCalculation = null;
    } catch (error) {
        saveSellerCalculationButton.disabled = false;
        setNotice(error.message, true);
        return;
    }

    try {
        await loadCalculations('seller');
        setNotice('Combined seller calculation saved to history.');
    } catch (error) {
        setNotice(`Calculation saved, but history could not be refreshed: ${error.message}`, true);
    }
});

async function restoreSession() {
    purchaseDateInput.value = localDateString();
    if (!sellerRegistrationRows.querySelector('.seller-registration-row')) {
        addSellerRegistrationRow();
    }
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
if (pendingResetToken !== null) {
    showResetPassword();
} else {
    restoreSession();
}
