const API_BASE_URL = 'http://localhost:5000';

let currentAppState = {
    cart: [],
    activeFilter: 'all'
};

document.addEventListener('DOMContentLoaded', () => {
    fetchRestaurants();
    setupEventHandlers();
});

// Communicates with native Node.js URL queries
async function fetchRestaurants(cuisine = 'all') {
    try {
        let endpoint = `${API_BASE_URL}/restaurants`;
        if (cuisine !== 'all') {
            endpoint += `?cuisine=${encodeURIComponent(cuisine)}`;
        }

        const response = await fetch(endpoint);
        if (!response.ok) throw new Error("Could not reach API endpoints");
        
        const data = await response.json();
        renderRestaurantGrid(data);
    } catch (err) {
        document.getElementById('restaurant-grid').innerHTML = 
            `<p class="empty-msg" style="color:red;">Error connecting to Vanilla Server Engine. Is server.js running?</p>`;
    }
}

function renderRestaurantGrid(items) {
    const gridContainer = document.getElementById('restaurant-grid');
    gridContainer.innerHTML = '';

    if (items.length === 0) {
        gridContainer.innerHTML = `<p class="empty-msg">No entries found.</p>`;
        return;
    }

    // Cleaned loop processing logic maps columns straight from database fields
    items.forEach(restaurant => {
        const stringifiedObj = encodeURIComponent(JSON.stringify(restaurant));
        
        const cardHtml = `
            <article class="card">
                <div class="card-img-container">
                    <img src="images/${restaurant.image}" alt="${restaurant.name}" class="card-photo">
                    <span class="card-badge-tag">${restaurant.cuisine}</span>
                </div>
                <div class="card-info">
                    <div class="card-meta">
                        <h2>${restaurant.name}</h2>
                        <span class="rating-badge">★ ${restaurant.rating}</span>
                    </div>
                    <p class="card-desc">${restaurant.desc}</p>
                    <div class="card-action">
                        <span class="price-tag">$${restaurant.price} avg</span>
                        <button class="btn-primary" onclick="addItemToCart('${stringifiedObj}')">Add to Order</button>
                    </div>
                </div>
            </article>
        `;
        gridContainer.insertAdjacentHTML('beforeend', cardHtml);
    });
}

function setupEventHandlers() {
    const cartToggle = document.getElementById('cart-toggle');
    const cartClose = document.getElementById('cart-close');
    const cartPanel = document.getElementById('cart-panel');

    cartToggle.addEventListener('click', () => cartPanel.classList.add('open'));
    cartClose.addEventListener('click', () => cartPanel.classList.remove('open'));

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelector('.filter-btn.active')?.classList.remove('active');
            e.target.classList.add('active');
            currentAppState.activeFilter = e.target.getAttribute('data-filter');
            fetchRestaurants(currentAppState.activeFilter);
        });
    });

    // Submits structural payloads back through vanilla streams
    document.getElementById('checkout-btn').addEventListener('click', async () => {
        if (currentAppState.cart.length === 0) return alert('Your cart is empty.');

        const totalCostValue = currentAppState.cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
        const structuredPayload = {
            items: currentAppState.cart.map(i => ({ id: i.id, name: i.name, quantity: i.qty })),
            totalCost: totalCostValue
        };

        try {
            const response = await fetch(`${API_BASE_URL}/orders`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(structuredPayload)
            });

            const result = await response.json();

            if (response.status === 201) {
                alert(`Success! ${result.message}\nOrder ID: ${result.order.id}`);
                currentAppState.cart = [];
                updateCartInterfaceView();
                cartPanel.classList.remove('open');
            } else {
                alert(`Error: ${result.message}`);
            }
        } catch (err) {
            alert('Failed submission transmission.');
        }
    });
}

window.addItemToCart = function(encodedObjString) {
    const restaurant = JSON.parse(decodeURIComponent(encodedObjString));
    const existing = currentAppState.cart.find(item => item.id === restaurant.id);

    if (existing) {
        existing.qty += 1;
    } else {
        currentAppState.cart.push({ ...restaurant, qty: 1 });
    }
    updateCartInterfaceView();
};

function updateCartInterfaceView() {
    const totalCount = currentAppState.cart.reduce((sum, current) => sum + current.qty, 0);
    document.getElementById('cart-count').textContent = totalCount;

    const cartContainer = document.getElementById('cart-items');
    if (currentAppState.cart.length === 0) {
        cartContainer.innerHTML = `<p class="empty-msg">Your cart is currently empty.</p>`;
        document.getElementById('cart-total-val').textContent = '0.00';
        return;
    }

    cartContainer.innerHTML = '';
    let combinedCost = 0;
    currentAppState.cart.forEach(item => {
        combinedCost += (item.price * item.qty);
        cartContainer.insertAdjacentHTML('beforeend', `
            <div class="cart-item">
                <div><strong>${item.name}</strong><br><small>$${item.price} x ${item.qty}</small></div>
                <span>$${item.price * item.qty}</span>
            </div>
        `);
    });
    document.getElementById('cart-total-val').textContent = combinedCost.toFixed(2);
}