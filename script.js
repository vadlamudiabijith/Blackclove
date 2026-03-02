// Filter functionality (unchanged)
const allFilterItems = document.querySelectorAll('.filter-item');
const allFilterBtns = document.querySelectorAll('.filter-btn');

// Set active button on page load
window.addEventListener('DOMContentLoaded', () => {
    allFilterBtns[1]?.classList.add('active-btn');
});

// Filter button click handler
allFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
        showFilteredContent(btn);
    });
});

function showFilteredContent(btn) {
    allFilterItems.forEach((item) => {
        if (item.classList.contains(btn.id)) {
            resetActiveBtn();
            btn.classList.add('active-btn');
            item.style.display = "block";
        } else {
            item.style.display = "none";
        }
    });
}

function resetActiveBtn() {
    allFilterBtns.forEach((btn) => {
        btn.classList.remove('active-btn');
    });
}

// Cart functionality
if (document.readyState == 'loading') {
    document.addEventListener('DOMContentLoaded', ready);
} else {
    ready();
}

function ready() {
    // Load cart from localStorage
    loadCartFromLocalStorage();

    // Add event listeners for dynamically added elements
    attachEventListeners();
}

function attachEventListeners() {
    // Remove cart item buttons
    const removeCartItemButtons = document.querySelectorAll('.remove-button');
    removeCartItemButtons.forEach(button => {
        button.removeEventListener('click', removeCartItem); // Prevent duplicate listeners
        button.addEventListener('click', removeCartItem);
    });

    // Quantity input change
    const quantityInputs = document.querySelectorAll('.quantity-input');
    quantityInputs.forEach(input => {
        input.removeEventListener('change', quantityChanged); // Prevent duplicate listeners
        input.addEventListener('change', quantityChanged);
    });

    // Add to cart buttons (for sproduct.html and other pages)
    const addToCartButtons = document.querySelectorAll('.btn-cart, .btn');
    addToCartButtons.forEach(button => {
        button.removeEventListener('click', addToCartClicked); // Prevent duplicate listeners
        button.addEventListener('click', addToCartClicked);
    });

    // Purchase button
    const purchaseButton = document.querySelector('#checkout-button');
    if (purchaseButton) {
        purchaseButton.removeEventListener('click', purchaseClicked); // Prevent duplicate listeners
        purchaseButton.addEventListener('click', purchaseClicked);
    }

    // Apply coupon button
    const applyCouponButton = document.querySelector('#apply-coupon');
    if (applyCouponButton) {
        applyCouponButton.removeEventListener('click', applyCoupon); // Prevent duplicate listeners
        applyCouponButton.addEventListener('click', applyCoupon);
    }
}

function purchaseClicked() {
    alert('Thank you for your purchase!!!');
    const cartItems = document.querySelector('#cart tbody');
    if (cartItems) {
        while (cartItems.hasChildNodes()) {
            cartItems.removeChild(cartItems.firstChild);
        }
    }
    updateCartTotal();
    localStorage.removeItem('cartItems');
}

function removeCartItem(event) {
    event.preventDefault();
    const buttonClicked = event.target.closest('.remove-button');
    buttonClicked.parentElement.parentElement.remove();
    updateCartTotal();
    saveCartToLocalStorage();
}

function quantityChanged(event) {
    const input = event.target;
    if (isNaN(input.value) || input.value <= 0) {
        input.value = 1;
    }
    updateCartTotal();
    saveCartToLocalStorage();
}

function addToCartClicked(event) {
    event.preventDefault();
    
    const button = event.target.closest('.btn, .btn-cart');
    const shopItem = button.closest('.single-pro-details, .pro');
    let title, price, imageSrc, quantity;

    if (shopItem.classList.contains('single-pro-details')) {
        // Single product page (sproduct.html)
        title = shopItem.querySelector('h4').innerText;
        price = shopItem.querySelector('h2').innerText.replace(/[₹]/g, '');
        imageSrc = document.getElementById('MainImg').src;
        quantity = parseInt(shopItem.querySelector('input[type="number"]').value) || 1;
    } else if (shopItem.classList.contains('pro')) {
        // Featured products
        title = shopItem.querySelector('h5').innerText;
        price = shopItem.querySelector('h4').innerText.replace(/[₹]/g, '');
        imageSrc = shopItem.querySelector('img').src;
        quantity = 1;
    }

    addItemToCartStorage(title, price, imageSrc, quantity);
    alert('Item added to cart!');
}

function addItemToCartStorage(title, price, imageSrc, quantity = 1) {
    let cartData = JSON.parse(localStorage.getItem('cartItems')) || [];
    
    const existingItemIndex = cartData.findIndex(item => item.title === title);
    
    if (existingItemIndex !== -1) {
        cartData[existingItemIndex].quantity = parseInt(cartData[existingItemIndex].quantity) + parseInt(quantity);
    } else {
        cartData.push({
            title: title,
            price: parseFloat(price).toFixed(2),
            imageSrc: imageSrc,
            quantity: parseInt(quantity)
        });
    }
    
    localStorage.setItem('cartItems', JSON.stringify(cartData));
    
    if (document.querySelector('#cart tbody')) {
        loadCartFromLocalStorage();
    }
}

function addItemToCart(title, price, imageSrc, quantity = 1) {
    const cartItems = document.querySelector('#cart tbody');
    if (!cartItems) return;

    // Check if item already exists
    const cartItemNames = cartItems.querySelectorAll('td:nth-child(3)');
    for (const itemName of cartItemNames) {
        if (itemName.innerText === title) {
            const quantityInput = itemName.parentElement.querySelector('.quantity-input');
            quantityInput.value = parseInt(quantityInput.value) + parseInt(quantity);
            quantityChanged({ target: quantityInput });
            return;
        }
    }

    const cartRow = document.createElement('tr');
    cartRow.classList.add('interactive-row');
    
    const priceValue = parseFloat(price).toFixed(2);
    const subtotal = (priceValue * quantity).toFixed(2);

    cartRow.innerHTML = `
        <td><a href="#" class="remove-button"><i class="far fa-times-circle"></i></a></td>
        <td><img src="${imageSrc}" alt="" style="width: 50px; height: 50px;"></td>
        <td>${title}</td>
        <td>₹${priceValue}</td>
        <td><input type="number" value="${quantity}" class="quantity-input" min="1"></td>
        <td>₹${subtotal}</td>
    `;

    cartItems.appendChild(cartRow);
    attachEventListeners();
    updateCartTotal();
}

function updateCartTotal() {
    const cartItemContainer = document.querySelector('#cart tbody');
    if (!cartItemContainer) return;

    const cartRows = cartItemContainer.querySelectorAll('tr');
    let total = 0;

    cartRows.forEach(row => {
        const priceElement = row.querySelector('td:nth-child(4)');
        const quantityElement = row.querySelector('.quantity-input');
        const price = parseFloat(priceElement.innerText.replace(/[₹]/g, ''));
        const quantity = parseInt(quantityElement.value) || 1;
        const subtotal = price * quantity;
        total += subtotal;
        row.querySelector('td:nth-child(6)').innerText = `₹${subtotal.toFixed(2)}`;
    });

    total = parseFloat(total.toFixed(2));
    const cartSubtotal = document.querySelector('#cart-subtotal');
    const cartTotal = document.querySelector('#cart-total');
    if (cartSubtotal && cartTotal) {
        cartSubtotal.innerText = `₹${total.toFixed(2)}`;
        cartTotal.innerText = `₹${total.toFixed(2)}`;
    }
}

function saveCartToLocalStorage() {
    const cartItems = document.querySelector('#cart tbody');
    if (!cartItems) return;

    const cartRows = cartItems.querySelectorAll('tr');
    const cartData = [];

    cartRows.forEach(row => {
        const title = row.querySelector('td:nth-child(3)').innerText;
        const price = row.querySelector('td:nth-child(4)').innerText.replace(/[₹]/g, '');
        const imageSrc = row.querySelector('img').src;
        const quantity = parseInt(row.querySelector('.quantity-input').value) || 1;

        cartData.push({
            title: title,
            price: parseFloat(price).toFixed(2),
            imageSrc: imageSrc,
            quantity: quantity
        });
    });

    localStorage.setItem('cartItems', JSON.stringify(cartData));
}

function loadCartFromLocalStorage() {
    const cartData = JSON.parse(localStorage.getItem('cartItems')) || [];
    const cartItems = document.querySelector('#cart tbody');
    if (!cartItems) return;

    // Clear existing items
    while (cartItems.firstChild) {
        cartItems.removeChild(cartItems.firstChild);
    }

    // Add items from localStorage
    cartData.forEach(item => {
        addItemToCart(item.title, item.price, item.imageSrc, item.quantity);
    });

    updateCartTotal();
}

function applyCoupon() {
    const couponInput = document.getElementById('coupon-input').value;
    const couponMessage = document.getElementById('coupon-message');
    let cartTotal = parseFloat(document.getElementById('cart-total').innerText.replace(/[₹]/g, ''));

    if (couponInput === 'SAVE10') {
        const discount = cartTotal * 0.1; // 10% discount
        cartTotal -= discount;
        document.getElementById('cart-total').innerText = `₹${cartTotal.toFixed(2)}`;
        couponMessage.innerText = 'Coupon applied! (10% off)';
        couponMessage.classList.add('coupon-applied');
    } else {
        couponMessage.innerText = 'Invalid coupon code.';
        couponMessage.classList.remove('coupon-applied');
    }
}