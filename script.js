// State management
let currentLanguage = localStorage.getItem('language') || 'en';
let currentCurrency = localStorage.getItem('currency') || 'USD';
let currentUser = JSON.parse(localStorage.getItem('user')) || null;
let cart = JSON.parse(localStorage.getItem('cart')) || [];

let games = [
    { id: 1, title: "Cyberpunk 2077", publisher: "CD Projekt", price: 59.99, discount: 25, platform: "steam", image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=400&h=200&fit=crop" },
    { id: 2, title: "The Witcher 3", publisher: "CD Projekt", price: 39.99, discount: 0, platform: "steam", image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=400&h=200&fit=crop" },
    { id: 3, title: "Assassin's Creed Valhalla", publisher: "Ubisoft", price: 59.99, discount: 40, platform: "steam", image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&h=200&fit=crop" },
    { id: 4, title: "Call of Duty: Modern Warfare", publisher: "Activision", price: 64.99, discount: 7, platform: "xbox", image: "https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?w=400&h=200&fit=crop" },
    { id: 5, title: "FIFA 24", publisher: "EA Sports", price: 69.99, discount: 10, platform: "xbox", image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=200&fit=crop" },
    { id: 6, title: "Grand Theft Auto V", publisher: "Rockstar Games", price: 29.99, discount: 0, platform: "steam", image: "https://images.unsplash.com/photo-1552820728-8b83bb6b773f?w=400&h=200&fit=crop" },
    { id: 7, title: "Red Dead Redemption 2", publisher: "Rockstar Games", price: 59.99, discount: 0, platform: "steam", image: "https://images.unsplash.com/photo-1552820728-8b83bb6b773f?w=400&h=200&fit=crop" },
    { id: 8, title: "Minecraft", publisher: "Mojang", price: 26.95, discount: 0, platform: "steam", image: "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=400&h=200&fit=crop" },
    { id: 9, title: "Hogwarts Legacy", publisher: "Warner Bros", price: 59.99, discount: 88, platform: "steam", image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=400&h=200&fit=crop" },
    { id: 10, title: "Elden Ring", publisher: "FromSoftware", price: 59.99, discount: 20, platform: "steam", image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=400&h=200&fit=crop" }
];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initializeLanguage();
    initializeCurrency();
    initializeAuth();
    loadBestSellers();
    loadDeals();
    loadLatestGames();
    updateCart();
    setupEventListeners();
    updateUI();
    addScrollEffects();
});

// Language functions
function initializeLanguage() {
    const lang = localStorage.getItem('language') || 'en';
    setLanguage(lang);
}

function setLanguage(lang) {
    currentLanguage = lang;
    localStorage.setItem('language', lang);
    
    // Update direction for RTL languages
    if (lang === 'ar' || lang === 'ku') {
        document.body.setAttribute('dir', 'rtl');
    } else {
        document.body.setAttribute('dir', 'ltr');
    }
    
    // Update all translatable elements
    document.querySelectorAll('[data-i18n]').forEach(element => {
        const key = element.getAttribute('data-i18n');
        const keys = key.split('.');
        let translation = translations[lang];
        
        for (const k of keys) {
            translation = translation?.[k];
        }
        
        if (translation) {
            element.textContent = translation;
        }
    });
    
    // Update language button
    const langNames = { en: 'EN', ku: 'KU', ar: 'AR' };
    document.getElementById('currentLanguage').textContent = langNames[lang];
    
    updateUI();
}

// Currency functions
function initializeCurrency() {
    const currency = localStorage.getItem('currency') || 'USD';
    setCurrency(currency);
}

function setCurrency(currency) {
    currentCurrency = currency;
    localStorage.setItem('currency', currency);
    const currencyBtns = document.querySelectorAll('#currentCurrency');
    currencyBtns.forEach(btn => {
        if (btn) btn.textContent = currency;
    });
    
    // Update currency display in gift modal
    const giftCurrency = document.getElementById('giftCurrency');
    if (giftCurrency) {
        giftCurrency.textContent = currency;
    }
    
    // Update game prices
    updateGamePrices();
    updateCart();
    updateUI();
}

function convertPrice(priceUSD) {
    const rate = currencyRates[currentCurrency];
    const converted = priceUSD * rate;
    
    // Format based on currency
    if (currentCurrency === 'IQD') {
        return Math.round(converted).toLocaleString();
    }
    return converted.toFixed(2);
}

function formatPrice(priceUSD) {
    const converted = convertPrice(priceUSD);
    const symbol = currencySymbols[currentCurrency];
    return `${symbol}${converted}`;
}

function updateGamePrices() {
    document.querySelectorAll('.price').forEach(priceEl => {
        const gameId = priceEl.getAttribute('data-game-id');
        if (gameId) {
            const game = games.find(g => g.id === parseInt(gameId));
            if (game) {
                const finalPrice = game.discount > 0 ? game.price * (1 - game.discount / 100) : game.price;
                priceEl.textContent = formatPrice(finalPrice);
            }
        }
    });
}

// Authentication functions
function initializeAuth() {
    if (currentUser) {
        showUserMenu();
    } else {
        showAuthButtons();
    }
}

function showAuthButtons() {
    document.getElementById('authButtons').style.display = 'flex';
    document.getElementById('userMenu').style.display = 'none';
}

function showUserMenu() {
    document.getElementById('authButtons').style.display = 'none';
    document.getElementById('userMenu').style.display = 'block';
    
    if (currentUser) {
        document.getElementById('userName').textContent = currentUser.username;
        if (currentUser.avatar) {
            document.getElementById('userAvatar').src = currentUser.avatar;
        }
    }
}

function login(email, password) {
    // Simulate login (in real app, this would be an API call)
    const user = {
        id: 1,
        username: email.split('@')[0],
        email: email,
        avatar: `https://ui-avatars.com/api/?name=${email.split('@')[0]}&background=0066ff&color=fff&size=128`,
        balance: 100.00
    };
    
    currentUser = user;
    localStorage.setItem('user', JSON.stringify(user));
    showUserMenu();
    closeModal('loginModal');
    showNotification('Login successful!', 'success');
}

function register(username, email, password) {
    // Simulate registration (in real app, this would be an API call)
    const user = {
        id: Date.now(),
        username: username,
        email: email,
        avatar: `https://ui-avatars.com/api/?name=${username}&background=0066ff&color=fff&size=128`,
        balance: 0.00
    };
    
    currentUser = user;
    localStorage.setItem('user', JSON.stringify(user));
    showUserMenu();
    closeModal('registerModal');
    showNotification('Registration successful!', 'success');
}

function logout() {
    currentUser = null;
    localStorage.removeItem('user');
    showAuthButtons();
    showNotification('Logged out successfully!', 'info');
}

function connectSocial(provider) {
    // Simulate social login (in real app, this would use OAuth)
    showNotification(`Connecting with ${provider}...`, 'info');
    
    setTimeout(() => {
        const user = {
            id: Date.now(),
            username: provider === 'Gmail' ? 'gmail_user' : provider === 'Steam' ? 'steam_user' : 'discord_user',
            email: `${provider.toLowerCase()}@example.com`,
            avatar: `https://ui-avatars.com/api/?name=${provider}&background=0066ff&color=fff&size=128`,
            balance: 50.00,
            connectedAccounts: [provider]
        };
        
        currentUser = user;
        localStorage.setItem('user', JSON.stringify(user));
        showUserMenu();
        closeModal('loginModal');
        closeModal('registerModal');
        showNotification(`Connected with ${provider} successfully!`, 'success');
    }, 1000);
}

// Gift money function
function sendGift(recipient, amount, message) {
    if (!currentUser) {
        showNotification('Please login first!', 'error');
        return;
    }
    
    const amountUSD = amount / currencyRates[currentCurrency];
    
    if (currentUser.balance < amountUSD) {
        showNotification('Insufficient balance!', 'error');
        return;
    }
    
    // Simulate gift sending (in real app, this would be an API call)
    currentUser.balance -= amountUSD;
    localStorage.setItem('user', JSON.stringify(currentUser));
    
    closeModal('giftModal');
    showNotification(`Gift of ${formatPrice(amountUSD)} sent to ${recipient}!`, 'success');
}

// Modal functions
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Games functions
function createGameCard(game) {
    const finalPrice = game.discount > 0 ? game.price * (1 - game.discount / 100) : game.price;
    const gameCard = document.createElement('div');
    gameCard.className = 'game-card';
    
    let discountBadge = '';
    if (game.discount > 0) {
        discountBadge = `<span class="discount-badge">${game.discount}% Off</span>`;
    }
    
    let platformBadge = '';
    if (game.platform) {
        platformBadge = `<span class="platform-badge">${game.platform}</span>`;
    }
    
    gameCard.innerHTML = `
        <div class="game-image-container">
            ${discountBadge}
            ${platformBadge}
            <img src="${game.image}" alt="${game.title}" class="game-image" onerror="this.src='https://via.placeholder.com/400x200/0066ff/ffffff?text=${encodeURIComponent(game.title)}'">
        </div>
        <div class="game-info">
            <h3 class="game-title">${game.title}</h3>
            <p class="game-publisher">${game.publisher}</p>
            <div class="game-price">
                <div>
                    ${game.discount > 0 ? `<span class="old-price">${formatPrice(game.price)}</span>` : ''}
                    <span class="price" data-game-id="${game.id}">${formatPrice(finalPrice)}</span>
                </div>
                <button class="btn-buy" onclick="addToCart(${game.id})">Add</button>
            </div>
        </div>
    `;
    return gameCard;
}

function loadBestSellers() {
    const grid = document.getElementById('bestSellersGrid');
    if (!grid) return;
    grid.innerHTML = '';
    const bestSellers = games.slice(0, 8);
    bestSellers.forEach(game => {
        grid.appendChild(createGameCard(game));
    });
}

function loadDeals() {
    const grid = document.getElementById('dealsGrid');
    if (!grid) return;
    grid.innerHTML = '';
    const deals = games.filter(g => g.discount > 0).slice(0, 8);
    deals.forEach(game => {
        grid.appendChild(createGameCard(game));
    });
}

function loadLatestGames() {
    const grid = document.getElementById('latestGamesGrid');
    if (!grid) return;
    grid.innerHTML = '';
    const latest = [...games].reverse().slice(0, 6);
    latest.forEach(game => {
        grid.appendChild(createGameCard(game));
    });
}

// Cart functions
function addToCart(gameId) {
    const game = games.find(g => g.id === gameId);
    if (!game) return;
    
    const existingItem = cart.find(item => item.id === gameId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...game, quantity: 1 });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCart();
    showNotification('Game added to cart!', 'success');
}

function removeFromCart(gameId) {
    cart = cart.filter(item => item.id !== gameId);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCart();
}

function updateCart() {
    const cartCount = document.getElementById('cartCount');
    if (cartCount) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
        cartCount.style.display = totalItems > 0 ? 'block' : 'none';
    }
    
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    if (!cartItems || !cartTotal) return;
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="cart-empty" data-i18n="cart.empty">Cart is empty</p>';
        cartTotal.textContent = formatPrice(0);
        return;
    }
    
    cartItems.innerHTML = '';
    let total = 0;
    
    cart.forEach(item => {
        const finalPrice = item.discount > 0 ? item.price * (1 - item.discount / 100) : item.price;
        total += finalPrice * item.quantity;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <img src="${item.image}" alt="${item.title}" class="cart-item-image">
            <div class="cart-item-info">
                <h4>${item.title}</h4>
                <p>${formatPrice(finalPrice)} x ${item.quantity}</p>
            </div>
            <button class="remove-item" onclick="removeFromCart(${item.id})">&times;</button>
        `;
        cartItems.appendChild(cartItem);
    });
    
    cartTotal.textContent = formatPrice(total);
}

function openCart() {
    document.getElementById('cartSidebar').classList.add('active');
    document.getElementById('cartOverlay').classList.add('active');
}

function closeCart() {
    document.getElementById('cartSidebar').classList.remove('active');
    document.getElementById('cartOverlay').classList.remove('active');
}

// Search function
function searchGames(query) {
    if (!query) {
        loadBestSellers();
        return;
    }
    
    const filtered = games.filter(game => 
        game.title.toLowerCase().includes(query.toLowerCase()) ||
        game.publisher.toLowerCase().includes(query.toLowerCase())
    );
    
    const grid = document.getElementById('bestSellersGrid');
    if (grid) {
        grid.innerHTML = '';
        if (filtered.length === 0) {
            grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-gray); padding: 40px;">No games found</p>';
        } else {
            filtered.forEach(game => {
                grid.appendChild(createGameCard(game));
            });
        }
    }
}

// Notification function
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    const colors = {
        success: '#4caf50',
        error: '#f44336',
        info: '#2196f3'
    };
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${colors[type] || colors.info};
        color: white;
        padding: 18px 25px;
        border-radius: 10px;
        z-index: 3000;
        animation: slideIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        box-shadow: 0 6px 20px rgba(0,0,0,0.3);
        font-weight: 500;
        font-size: 15px;
        max-width: 350px;
    `;
    
    if (document.body.getAttribute('dir') === 'rtl') {
        notification.style.right = 'auto';
        notification.style.left = '20px';
    }
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.4s';
        setTimeout(() => notification.remove(), 400);
    }, 3000);
}

// Scroll effects
function addScrollEffects() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    document.querySelectorAll('.game-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.6s, transform 0.6s';
        observer.observe(card);
    });
}

// Event listeners
function setupEventListeners() {
    // Language selector
    const languageBtn = document.getElementById('languageBtn');
    const languageDropdown = document.getElementById('languageDropdown');
    
    languageBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        languageDropdown.classList.toggle('active');
        currencyDropdown.classList.remove('active');
        userDropdown.classList.remove('active');
    });
    
    document.querySelectorAll('.language-option').forEach(option => {
        option.addEventListener('click', () => {
            const lang = option.getAttribute('data-lang');
            setLanguage(lang);
            languageDropdown.classList.remove('active');
        });
    });
    
    // Currency selector (top bar)
    const currencyBtn = document.querySelector('.top-bar .currency-btn');
    const currencyDropdown = document.querySelector('.top-bar .currency-dropdown');
    
    if (currencyBtn && currencyDropdown) {
        currencyBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            currencyDropdown.classList.toggle('active');
            languageDropdown.classList.remove('active');
        });
        
        document.querySelectorAll('.top-bar .currency-option').forEach(option => {
            option.addEventListener('click', () => {
                const currency = option.getAttribute('data-currency');
                setCurrency(currency);
                currencyDropdown.classList.remove('active');
            });
        });
    }
    
    // Cart
    document.getElementById('cartBtn').addEventListener('click', openCart);
    document.getElementById('closeCart').addEventListener('click', closeCart);
    document.getElementById('cartOverlay').addEventListener('click', closeCart);
    document.getElementById('checkoutBtn').addEventListener('click', () => {
        if (cart.length === 0) {
            showNotification('Cart is empty!', 'error');
            return;
        }
        if (!currentUser) {
            closeCart();
            openModal('loginModal');
            showNotification('Please login to checkout!', 'info');
            return;
        }
        showNotification('Checkout functionality coming soon!', 'info');
    });
    
    // Search
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        let searchTimeout;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                searchGames(e.target.value);
            }, 300);
        });
    }
    
    document.querySelectorAll('.currency-option').forEach(option => {
        option.addEventListener('click', () => {
            const currency = option.getAttribute('data-currency');
            setCurrency(currency);
            currencyDropdown.classList.remove('active');
        });
    });
    
    // Auth buttons
    document.getElementById('loginBtn').addEventListener('click', () => openModal('loginModal'));
    document.getElementById('registerBtn').addEventListener('click', () => openModal('registerModal'));
    
    // Login form
    document.getElementById('loginForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        login(email, password);
        document.getElementById('loginForm').reset();
    });
    
    // Register form
    document.getElementById('registerForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('registerUsername').value;
        const email = document.getElementById('registerEmail').value;
        const password = document.getElementById('registerPassword').value;
        const confirm = document.getElementById('registerConfirm').value;
        
        if (password !== confirm) {
            showNotification('Passwords do not match!', 'error');
            return;
        }
        
        register(username, email, password);
        document.getElementById('registerForm').reset();
    });
    
    // Social login buttons
    document.getElementById('gmailLogin').addEventListener('click', () => connectSocial('Gmail'));
    document.getElementById('steamLogin').addEventListener('click', () => connectSocial('Steam'));
    document.getElementById('discordLogin').addEventListener('click', () => connectSocial('Discord'));
    
    document.getElementById('gmailRegister').addEventListener('click', () => connectSocial('Gmail'));
    document.getElementById('steamRegister').addEventListener('click', () => connectSocial('Steam'));
    document.getElementById('discordRegister').addEventListener('click', () => connectSocial('Discord'));
    
    // User menu
    const userBtn = document.getElementById('userBtn');
    const userDropdown = document.getElementById('userDropdown');
    
    userBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        userDropdown.classList.toggle('active');
        languageDropdown.classList.remove('active');
        currencyDropdown.classList.remove('active');
    });
    
    document.getElementById('logoutBtn').addEventListener('click', () => {
        logout();
        userDropdown.classList.remove('active');
    });
    
    // Gift money
    const giftLink = document.querySelector('[href="#gift"]');
    if (giftLink) {
        giftLink.addEventListener('click', (e) => {
            e.preventDefault();
            if (currentUser) {
                openModal('giftModal');
            } else {
                openModal('loginModal');
            }
            userDropdown.classList.remove('active');
        });
    }
    
    document.getElementById('giftForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const recipient = document.getElementById('giftRecipient').value;
        const amount = parseFloat(document.getElementById('giftAmount').value);
        const message = document.getElementById('giftMessage').value;
        sendGift(recipient, amount, message);
        document.getElementById('giftForm').reset();
    });
    
    // Close modals
    document.getElementById('closeLogin').addEventListener('click', () => closeModal('loginModal'));
    document.getElementById('closeRegister').addEventListener('click', () => closeModal('registerModal'));
    document.getElementById('closeGift').addEventListener('click', () => closeModal('giftModal'));
    
    // Close modals on outside click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal.id);
            }
        });
    });
    
    // Close dropdowns on outside click
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.currency-selector') && !e.target.closest('.language-selector') && !e.target.closest('.user-menu')) {
            document.querySelectorAll('.currency-dropdown, .language-dropdown, .user-dropdown').forEach(dropdown => {
                dropdown.classList.remove('active');
            });
        }
    });
    
    // Hero explore button
    const heroBtn = document.querySelector('.btn-large');
    if (heroBtn) {
        heroBtn.addEventListener('click', () => {
            document.getElementById('games').scrollIntoView({ behavior: 'smooth' });
        });
    }

    // Navigation dropdowns for PC, PlayStation, Xbox, Nintendo and Gift Cards
    const pcDropdown = document.getElementById('pcDropdown')?.closest('.nav-item-dropdown');
    const playstationDropdown = document.getElementById('playstationDropdown')?.closest('.nav-item-dropdown');
    const xboxDropdown = document.getElementById('xboxDropdown')?.closest('.nav-item-dropdown');
    const nintendoDropdown = document.getElementById('nintendoDropdown')?.closest('.nav-item-dropdown');
    const giftCardsDropdown = document.getElementById('giftCardsDropdown')?.closest('.nav-item-dropdown');
    
    // Handle click events for mobile devices
    if (pcDropdown) {
        const pcNavItem = pcDropdown.querySelector('.nav-item');
        pcNavItem.addEventListener('click', (e) => {
            // Only prevent default on mobile/tablet
            if (window.innerWidth <= 768) {
                e.preventDefault();
                pcDropdown.classList.toggle('active');
                // Close other dropdowns
                if (playstationDropdown) playstationDropdown.classList.remove('active');
                if (xboxDropdown) xboxDropdown.classList.remove('active');
                if (nintendoDropdown) nintendoDropdown.classList.remove('active');
                if (giftCardsDropdown) giftCardsDropdown.classList.remove('active');
            }
        });
    }

    if (playstationDropdown) {
        const playstationNavItem = playstationDropdown.querySelector('.nav-item');
        playstationNavItem.addEventListener('click', (e) => {
            // Only prevent default on mobile/tablet
            if (window.innerWidth <= 768) {
                e.preventDefault();
                playstationDropdown.classList.toggle('active');
                // Close other dropdowns
                if (pcDropdown) pcDropdown.classList.remove('active');
                if (xboxDropdown) xboxDropdown.classList.remove('active');
                if (nintendoDropdown) nintendoDropdown.classList.remove('active');
                if (giftCardsDropdown) giftCardsDropdown.classList.remove('active');
            }
        });
    }

    if (xboxDropdown) {
        const xboxNavItem = xboxDropdown.querySelector('.nav-item');
        xboxNavItem.addEventListener('click', (e) => {
            // Only prevent default on mobile/tablet
            if (window.innerWidth <= 768) {
                e.preventDefault();
                xboxDropdown.classList.toggle('active');
                // Close other dropdowns
                if (pcDropdown) pcDropdown.classList.remove('active');
                if (playstationDropdown) playstationDropdown.classList.remove('active');
                if (nintendoDropdown) nintendoDropdown.classList.remove('active');
                if (giftCardsDropdown) giftCardsDropdown.classList.remove('active');
            }
        });
    }

    if (nintendoDropdown) {
        const nintendoNavItem = nintendoDropdown.querySelector('.nav-item');
        nintendoNavItem.addEventListener('click', (e) => {
            // Only prevent default on mobile/tablet
            if (window.innerWidth <= 768) {
                e.preventDefault();
                nintendoDropdown.classList.toggle('active');
                // Close other dropdowns
                if (pcDropdown) pcDropdown.classList.remove('active');
                if (playstationDropdown) playstationDropdown.classList.remove('active');
                if (xboxDropdown) xboxDropdown.classList.remove('active');
                if (giftCardsDropdown) giftCardsDropdown.classList.remove('active');
            }
        });
    }

    if (giftCardsDropdown) {
        const giftCardsNavItem = giftCardsDropdown.querySelector('.nav-item');
        giftCardsNavItem.addEventListener('click', (e) => {
            // Only prevent default on mobile/tablet
            if (window.innerWidth <= 768) {
                e.preventDefault();
                giftCardsDropdown.classList.toggle('active');
                // Close other dropdowns
                if (pcDropdown) pcDropdown.classList.remove('active');
                if (playstationDropdown) playstationDropdown.classList.remove('active');
                if (xboxDropdown) xboxDropdown.classList.remove('active');
                if (nintendoDropdown) nintendoDropdown.classList.remove('active');
            }
        });
    }

    // Close dropdowns when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.nav-item-dropdown')) {
            if (pcDropdown) pcDropdown.classList.remove('active');
            if (playstationDropdown) playstationDropdown.classList.remove('active');
            if (xboxDropdown) xboxDropdown.classList.remove('active');
            if (nintendoDropdown) nintendoDropdown.classList.remove('active');
            if (giftCardsDropdown) giftCardsDropdown.classList.remove('active');
        }
    });
}

function updateUI() {
    // Update active currency option
    document.querySelectorAll('.currency-option').forEach(option => {
        option.classList.remove('active');
        if (option.getAttribute('data-currency') === currentCurrency) {
            option.classList.add('active');
        }
    });
    
    // Update active language option
    document.querySelectorAll('.language-option').forEach(option => {
        option.classList.remove('active');
        if (option.getAttribute('data-lang') === currentLanguage) {
            option.classList.add('active');
        }
    });
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
    
    body[dir="rtl"] @keyframes slideIn {
        from {
            transform: translateX(-400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    body[dir="rtl"] @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(-400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Gift Cards Functions
function createGiftCard(amount, price, icon, type, label = 'Gift Card', displayAmount = null) {
    const card = document.createElement('div');
    card.className = 'gift-card-item';
    card.onclick = () => addGiftCardToCart(amount, price, type, displayAmount || amount);
    
    const displayText = displayAmount ? displayAmount : `$${amount}`;
    
    card.innerHTML = `
        <div class="gift-card-icon">${icon}</div>
        <div class="gift-card-amount">${displayText}</div>
        <div class="gift-card-label">${label}</div>
        <div class="gift-card-price">${formatPrice(price)}</div>
        <button class="btn btn-primary" style="width: 100%;">Add to Cart</button>
    `;
    
    return card;
}

function loadGiftCards(type, gridId) {
    const grid = document.getElementById(gridId);
    if (!grid) return;
    
    grid.innerHTML = '';
    
    if (type === 'steam') {
        const amounts = [10, 20, 25, 50, 75, 100];
        const icon = '<i class="fab fa-steam"></i>';
        amounts.forEach(amount => {
            const card = createGiftCard(amount, amount, icon, type);
            grid.appendChild(card);
        });
    } else if (type === 'playstation') {
        const amounts = [10, 20, 25, 50, 75, 100];
        const icon = '<i class="fab fa-playstation"></i>';
        amounts.forEach(amount => {
            const card = createGiftCard(amount, amount, icon, type);
            grid.appendChild(card);
        });
    } else if (type === 'apple') {
        const amounts = [5, 10, 15, 20, 25, 30, 50, 100];
        const icon = '<i class="fab fa-apple"></i>';
        amounts.forEach(amount => {
            const card = createGiftCard(amount, amount, icon, type);
            grid.appendChild(card);
        });
    } else if (type === 'pubg') {
        // PUBG UC cards with bonus
        const pubgCards = [
            { uc: 60, price: 0.99, display: '60 UC' },
            { uc: 325, price: 4.99, display: '300+25 UC' },
            { uc: 660, price: 9.99, display: '600+60 UC' },
            { uc: 1800, price: 24.99, display: '1500+300 UC' },
            { uc: 3850, price: 49.99, display: '3000+850 UC' },
            { uc: 8100, price: 99.99, display: '8100 UC' }
        ];
        const icon = '<i class="fas fa-gamepad"></i>';
        pubgCards.forEach(cardData => {
            const card = createGiftCard(cardData.uc, cardData.price, icon, 'pubg', 'PUBG UC', cardData.display);
            grid.appendChild(card);
        });
    }
}

function showGiftCardsPage(type) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        if (!section.classList.contains('gift-cards-page')) {
            section.style.display = 'none';
        }
    });
    
    // Show the specific gift cards page
    if (type === 'steam') {
        document.getElementById('steam-gift-cards').style.display = 'block';
        loadGiftCards('steam', 'steamGiftCardsGrid');
    } else if (type === 'playstation') {
        document.getElementById('playstation-gift-cards').style.display = 'block';
        loadGiftCards('playstation', 'playstationGiftCardsGrid');
    } else if (type === 'apple') {
        document.getElementById('apple-gift-cards').style.display = 'block';
        loadGiftCards('apple', 'appleGiftCardsGrid');
    } else if (type === 'pubg') {
        document.getElementById('pubg-uc').style.display = 'block';
        loadGiftCards('pubg', 'pubgUcGrid');
    }
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function closeGiftCardsPage() {
    // Hide all gift cards pages
    document.querySelectorAll('.gift-cards-page').forEach(page => {
        page.style.display = 'none';
    });
    
    // Show all other sections
    document.querySelectorAll('.section').forEach(section => {
        if (!section.classList.contains('gift-cards-page')) {
            section.style.display = 'block';
        }
    });
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function addGiftCardToCart(amount, price, type, displayAmount = null) {
    let title = '';
    let image = '';
    
    if (type === 'steam') {
        title = `Steam Gift Card $${amount}`;
        image = 'https://cdn-icons-png.flaticon.com/512/2111/2111628.png';
    } else if (type === 'playstation') {
        title = `PlayStation Gift Card $${amount}`;
        image = 'https://cdn-icons-png.flaticon.com/512/2111/2111624.png';
    } else if (type === 'apple') {
        title = `Apple Gift Card $${amount}`;
        image = 'https://cdn-icons-png.flaticon.com/512/179/179309.png';
    } else if (type === 'pubg') {
        title = `PUBG UC ${displayAmount || amount}`;
        image = 'https://cdn-icons-png.flaticon.com/512/732/732221.png';
    }
    
    const giftCard = {
        id: `gift-${type}-${amount}-${Date.now()}`,
        title: title,
        price: price,
        discount: 0,
        platform: type,
        image: image,
        quantity: 1,
        type: 'gift-card',
        amount: amount,
        displayAmount: displayAmount
    };
    
    cart.push(giftCard);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCart();
    showNotification(`${giftCard.title} added to cart!`, 'success');
}

// Add event listeners for gift cards navigation
document.addEventListener('DOMContentLoaded', () => {
    // Steam Gift Cards
    const steamGiftCardsLink = document.querySelector('[href="#steam-gift-cards"]');
    if (steamGiftCardsLink) {
        steamGiftCardsLink.addEventListener('click', (e) => {
            e.preventDefault();
            showGiftCardsPage('steam');
        });
    }
    
    // PlayStation Gift Cards
    const playstationGiftCardsLink = document.querySelector('[href="#playstation-gift-cards"]');
    if (playstationGiftCardsLink) {
        playstationGiftCardsLink.addEventListener('click', (e) => {
            e.preventDefault();
            showGiftCardsPage('playstation');
        });
    }
    
    // Apple Gift Cards
    const appleGiftCardsLink = document.querySelector('[href="#apple"]');
    if (appleGiftCardsLink) {
        appleGiftCardsLink.addEventListener('click', (e) => {
            e.preventDefault();
            showGiftCardsPage('apple');
        });
    }
    
    // PUBG UC
    const pubgUcLink = document.querySelector('[href="#pubg-uc"]');
    if (pubgUcLink) {
        pubgUcLink.addEventListener('click', (e) => {
            e.preventDefault();
            showGiftCardsPage('pubg');
        });
    }
    
    // Also check in dropdown menu
    setTimeout(() => {
        const steamDropdownLink = document.querySelector('#giftCardsDropdown [href="#steam-gift-cards"]');
        if (steamDropdownLink) {
            steamDropdownLink.addEventListener('click', (e) => {
                e.preventDefault();
                showGiftCardsPage('steam');
            });
        }
        
        // Check for PlayStation gift cards in PlayStation dropdown
        const psGiftCardsLink = document.querySelector('#playstationDropdown [href="#playstation-gift-cards"]');
        if (psGiftCardsLink) {
            psGiftCardsLink.addEventListener('click', (e) => {
                e.preventDefault();
                showGiftCardsPage('playstation');
            });
        }
        
        // Check for Apple in Gift Cards dropdown
        const appleDropdownLink = document.querySelector('#giftCardsDropdown [href="#apple"]');
        if (appleDropdownLink) {
            appleDropdownLink.addEventListener('click', (e) => {
                e.preventDefault();
                showGiftCardsPage('apple');
            });
        }
        
        // Check for PUBG UC in Gift Cards dropdown
        const pubgDropdownLink = document.querySelector('#giftCardsDropdown [href="#pubg-uc"]');
        if (pubgDropdownLink) {
            pubgDropdownLink.addEventListener('click', (e) => {
                e.preventDefault();
                showGiftCardsPage('pubg');
            });
        }
    }, 100);
});

// Make functions global for onclick handlers
window.showGiftCardsPage = showGiftCardsPage;
window.closeGiftCardsPage = closeGiftCardsPage;

