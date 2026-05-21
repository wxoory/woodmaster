// === КЕРУВАННЯ МОДАЛЬНИМ ВІКНОМ ЗАМОВЛЕНЬ ===
function openOrderModal() {
    const modal = document.getElementById('order-modal');
    if (modal) modal.style.display = 'flex';
}

function closeOrderModal() {
    const modal = document.getElementById('order-modal');
    if (modal) {
        modal.style.display = 'none';
        document.getElementById('modal-order-form').reset();
    }
}

// Глобальні змінні та функції для доступу з модального вікна
let orders = [];
let renderOrders = () => {};

document.addEventListener('DOMContentLoaded', () => {
    
    // === 1. ЗАХИСТ АДМІНКИ ===
    if (window.location.pathname.includes('admin.html')) {
        const isLoggedIn = localStorage.getItem('isLoggedIn');
        if (isLoggedIn !== 'true') {
            window.location.href = 'auth.html';
            return;
        }
    }

    // === 2. ДИНАМІЧНІ СПОВІЩЕННЯ ===
    const showNotification = (message, type = 'success') => {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerText = message;
        Object.assign(toast.style, {
            position: 'fixed', bottom: '20px', right: '20px',
            padding: '12px 24px', borderRadius: '8px',
            backgroundColor: type === 'success' ? '#00f3ff' : type === 'danger' ? '#ff0040' : '#999',
            color: '#111', fontWeight: '600', zIndex: '2500',
            boxShadow: '0 4px 20px rgba(0, 243, 255, 0.2)',
            animation: 'fadeInSlide 0.5s ease-out'
        });
        document.body.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.5s ease';
            setTimeout(() => toast.remove(), 500);
        }, 3000);
    };

    // Словник для гарного відображення назв категорій в адмінці
    const categoryNames = {
        kitchen: 'Кухня',
        bedroom: 'Спальня',
        office: 'Офіс',
        living_room: 'Вітальня'
    };

    // === 3. БАЗА ДАНИХ (Ініціалізація) ===
    orders = JSON.parse(localStorage.getItem('wood_orders')) || [
        { id: 101, type: 'Стіл обідній', material: 'Дуб', client: 'Іван Іванов', status: 'В роботі' },
        { id: 102, type: 'Шафа-купе', material: 'МДФ', client: 'Марія Петренко', status: 'Очікує' }
    ];
    if (!localStorage.getItem('wood_orders')) {
        localStorage.setItem('wood_orders', JSON.stringify(orders));
    }

    let initialProducts = [
        { name: 'Стіл лофт "Онікс"', category: 'living_room', price: '12 500 грн', desc: "Масив дуба, металевий каркас. Ідеально для сучасного інтер'єру." },
        { name: 'Шафа-купе "Неон"', category: 'bedroom', price: '24 000 грн', desc: 'МДФ dynamic панелі з матовим покриттям та прихованою фурнітурою.' },
        { name: 'Крісло "Ерго"', category: 'office', price: '8 200 грн', desc: 'Зручне крісло для робочої зони з натурального ясена.' },
        { name: 'Ліжко "Кібер"', category: 'bedroom', price: '32 000 грн', desc: "Двоспальне ліжко з масиву ясена з інтегрованою LED-підсвіткою узголів'я." },
        { name: 'Тумба під ТВ "Стелс"', category: 'living_room', price: '9 500 грн', desc: 'Мінімалістична підвісна тумба чорного кольору з механізмом відкривання Push-to-Open.' },
        { name: 'Журнальний столик "Гексагон"', category: 'living_room', price: '4 800 грн', desc: 'Стильний столик геометричної форми зі стільницею з тонованого скла.' }
    ];
    let products = JSON.parse(localStorage.getItem('wood_catalog')) || initialProducts;
    if (!localStorage.getItem('wood_catalog')) {
        localStorage.setItem('wood_catalog', JSON.stringify(products));
    }

    // === 4. ВІДОБРАЖЕННЯ ДАНИХ В АДМІНЦІ ===
    const adminTableBody = document.querySelector('table tbody');
    const productsTableBody = document.getElementById('products-table-body');

    // Перевизначаємо глобальну функцію рендеру
    renderOrders = () => {
        if (!adminTableBody) return;
        adminTableBody.innerHTML = '';
        orders.forEach(order => {
            let statusClass = 'pending'; 
            if (order.status === 'В роботі') statusClass = 'active';
            if (order.status === 'Виконано') statusClass = 'success';
            if (order.status === 'Скасовано') statusClass = 'canceled';

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${order.id}</td>
                <td>${order.type}</td>
                <td>${order.material}</td>
                <td>${order.client}</td>
                <td><span class="status ${statusClass}">${order.status}</span></td>
                <td class="action-buttons">
                    <button type="button" class="btn btn-change">Змінити</button>
                    <button type="button" class="btn btn-danger">Видалити</button>
                </td>
            `;
            adminTableBody.appendChild(tr);
        });
    };

    const renderAdminProducts = () => {
        if (!productsTableBody) return;
        productsTableBody.innerHTML = '';
        products.forEach((prod, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="prod-name" style="font-weight: 600; color: var(--accent-blue);">${prod.name}</td>
                <td class="prod-category" data-value="${prod.category}">${categoryNames[prod.category] || prod.category}</td>
                <td class="prod-price">${prod.price}</td>
                <td class="prod-desc" style="max-width: 250px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${prod.desc}</td>
                <td class="action-buttons">
                    <button type="button" class="btn btn-change-product" data-index="${index}">Змінити</button>
                    <button type="button" class="btn btn-danger btn-delete-product" data-index="${index}">Видалити з каталогу</button>
                </td>
            `;
            productsTableBody.appendChild(tr);
        });
    };

    renderOrders();
    renderAdminProducts();

    // === 5. РОЗПОДІЛ ТОВАРІВ ЗА КАТЕГОРІЯМИ (catalog.html) ===
    const categories = ['kitchen', 'bedroom', 'office', 'living_room'];
    categories.forEach(cat => {
        const grid = document.getElementById(`category-${cat}`);
        if (grid) {
            grid.innerHTML = '';
            const filtered = products.filter(p => p.category === cat);
            
            if (filtered.length === 0) {
                grid.innerHTML = `<p style="color: var(--text-muted); padding: 10px;">У цій категорії поки немає товарів.</p>`;
                return;
            }

            filtered.forEach(prod => {
                const div = document.createElement('div');
                div.className = 'card product-card';
                div.innerHTML = `
                    <h3>${prod.name}</h3>
                    <p class="price">${prod.price}</p>
                    <p>${prod.desc}</p>
                    <button class="btn btn-primary">Детальніше</button>
                `;
                grid.appendChild(div);
            });
        }
    });

    // === 6. КЕРУВАННЯ ЗАМОВЛЕННЯМИ (Зміна статусів та видалення) ===
    if (adminTableBody) {
        adminTableBody.addEventListener('click', (e) => {
            const row = e.target.closest('tr');
            if (!row) return;
            const orderId = parseInt(row.cells[0].innerText);

            if (e.target.classList.contains('btn-danger')) {
                if (confirm(`Видалити замовлення №${orderId}?`)) {
                    orders = orders.filter(o => o.id !== orderId);
                    localStorage.setItem('wood_orders', JSON.stringify(orders));
                    row.style.transform = 'translateX(20px)'; row.style.opacity = '0'; row.style.transition = 'all 0.3s ease';
                    setTimeout(() => { renderOrders(); showNotification(`Замовлення №${orderId} видалено`, 'danger'); }, 300);
                }
                return;
            }

            if (e.target.classList.contains('btn-change') && e.target.innerText === 'Змінити') {
                const statusCell = row.cells[4];
                const statusSpan = statusCell.querySelector('.status');
                if (statusCell.querySelector('select')) return;

                const currentStatus = statusSpan.innerText;
                statusSpan.style.display = 'none';

                const select = document.createElement('select');
                ['В роботі', 'Очікує', 'Виконано', 'Скасовано'].forEach(opt => {
                    const option = document.createElement('option');
                    option.value = opt; option.text = opt;
                    if (opt === currentStatus) option.selected = true;
                    select.appendChild(option);
                });

                Object.assign(select.style, {
                    backgroundColor: '#111', color: '#e0e0e0', border: '1px solid #00f3ff', borderRadius: '4px', padding: '2px 5px'
                });
                statusCell.appendChild(select);
                e.target.innerText = 'Зберегти'; e.target.style.borderColor = '#00f3ff'; e.target.style.color = '#00f3ff';

            } else if (e.target.classList.contains('btn-change') && e.target.innerText === 'Зберегти') {
                const statusCell = row.cells[4];
                const select = statusCell.querySelector('select');
                if (select) {
                    const newValue = select.value;
                    const orderIndex = orders.findIndex(o => o.id === orderId);
                    if (orderIndex !== -1) {
                        orders[orderIndex].status = newValue;
                        localStorage.setItem('wood_orders', JSON.stringify(orders));
                    }
                    renderOrders();
                    showNotification(`Статус №${orderId} змінено на "${newValue}"`);
                }
            }
        });
    }

    // === 7. ОБРОБКА ФОРМИ ВСЕРЕДИНІ МОДАЛЬНОГО ВІКНА ЗАМОВЛЕНЬ ===
    const modalForm = document.getElementById('modal-order-form');
    if (modalForm) {
        modalForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Генерація унікального ID
            const nextId = orders.length > 0 ? Math.max(...orders.map(o => o.id)) + 1 : 101;
            
            const newOrder = {
                id: nextId,
                type: document.getElementById('modal-order-type').value.trim(),
                material: document.getElementById('modal-order-material').value.trim(),
                client: document.getElementById('modal-order-client').value.trim(),
                status: document.getElementById('modal-order-status').value
            };
            
            orders.push(newOrder);
            localStorage.setItem('wood_orders', JSON.stringify(orders));
            
            renderOrders(); // Динамічно оновлюємо таблицю без перезавантаження сторінки!
            closeOrderModal(); // Закриваємо модалку та очищуємо форму
            showNotification(`Замовлення №${nextId} успішно створено клієнту ${newOrder.client}!`);
        });
    }

    // === 8. КЕРУВАННЯ КАТАЛОГОМ (Додавання, Редагування, Видалення товарів) ===
    const addProductForm = document.querySelector('form.admin-form');
    
    if (addProductForm && window.location.pathname.includes('admin.html')) {
        addProductForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(addProductForm);
            
            const newProduct = {
                name: formData.get('item_name'),
                category: formData.get('category'),
                price: Number(formData.get('price')).toLocaleString('uk-UA') + ' грн',
                desc: formData.get('desc') || 'Опис відсутній.'
            };

            products.push(newProduct);
            localStorage.setItem('wood_catalog', JSON.stringify(products));
            
            renderAdminProducts();
            showNotification(`Виріб "${newProduct.name}" успішно додано в категорію "${categoryNames[newProduct.category]}"!`);
            addProductForm.reset();
        });
    }

    if (productsTableBody) {
        productsTableBody.addEventListener('click', (e) => {
            const row = e.target.closest('tr');
            if (!row) return;
            const index = parseInt(e.target.getAttribute('data-index'));

            // Видалення товару
            if (e.target.classList.contains('btn-delete-product')) {
                const prodName = products[index].name;
                if (confirm(`Ви впевнені, що хочете видалити "${prodName}"?`)) {
                    row.style.transform = 'translateX(20px)'; row.style.opacity = '0'; row.style.transition = 'all 0.3s ease';
                    setTimeout(() => {
                        products.splice(index, 1);
                        localStorage.setItem('wood_catalog', JSON.stringify(products));
                        renderAdminProducts();
                        showNotification(`Виріб "${prodName}" видалено з каталогу`, 'danger');
                    }, 300);
                }
                return;
            }

            // Редагування товару
            if (e.target.classList.contains('btn-change-product')) {
                if (e.target.innerText === 'Змінити') {
                    const nameCell = row.querySelector('.prod-name');
                    const catCell = row.querySelector('.prod-category');
                    const priceCell = row.querySelector('.prod-price');
                    const descCell = row.querySelector('.prod-desc');
                    const currentCat = catCell.getAttribute('data-value');

                    nameCell.innerHTML = `<input type="text" value="${products[index].name}" style="width:100%; padding:4px; background:#111; color:#fff; border:1px solid #00f3ff; border-radius:4px;">`;
                    priceCell.innerHTML = `<input type="text" value="${products[index].price}" style="width:100%; padding:4px; background:#111; color:#fff; border:1px solid #00f3ff; border-radius:4px;">`;
                    descCell.innerHTML = `<textarea style="width:100%; padding:4px; background:#111; color:#fff; border:1px solid #00f3ff; border-radius:4px;" rows="2">${products[index].desc}</textarea>`;
                    
                    let catSelect = `<select style="width:100%; padding:4px; background:#111; color:#fff; border:1px solid #00f3ff; border-radius:4px;">`;
                    for (let key in categoryNames) {
                        catSelect += `<option value="${key}" ${key === currentCat ? 'selected' : ''}>${categoryNames[key]}</option>`;
                    }
                    catSelect += `</select>`;
                    catCell.innerHTML = catSelect;

                    e.target.innerText = 'Зберегти'; e.target.style.borderColor = '#00f3ff'; e.target.style.color = '#00f3ff';

                } else if (e.target.innerText === 'Зберегти') {
                    const newName = row.querySelector('.prod-name input').value.trim();
                    const newCat = row.querySelector('.prod-category select').value;
                    const newPrice = row.querySelector('.prod-price input').value.trim();
                    const newDesc = row.querySelector('.prod-desc textarea').value.trim();

                    if (!newName || !newPrice) {
                        showNotification("Назва та ціна не можуть бути порожніми!", "danger");
                        return;
                    }

                    products[index].name = newName;
                    products[index].category = newCat;
                    products[index].price = newPrice;
                    products[index].desc = newDesc;

                    localStorage.setItem('wood_catalog', JSON.stringify(products));
                    renderAdminProducts();
                    showNotification(`Дані виробу "${newName}" успішно оновлено!`);
                }
            }
        });
    }

    // === 9. ОБРОБКА ФОРМИ ЗАМОВЛЕННЯ (Зовнішній клієнтський інтерфейс order.html) ===
    const orderForm = document.querySelector('form.admin-form');
    if (orderForm && window.location.pathname.includes('order.html')) {
        orderForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(orderForm);
            
            const nextId = orders.length > 0 ? Math.max(...orders.map(o => o.id)) + 1 : 101;
            const selectedCat = formData.get('order_category');

            const newOrder = {
                id: nextId,
                type: formData.get('details').substring(0, 20) + '...',
                material: categoryNames[selectedCat] || selectedCat,
                client: formData.get('client_name'),
                status: 'Очікує'
            };

            orders.push(newOrder);
            localStorage.setItem('wood_orders', JSON.stringify(orders));
            showNotification(`Дякуємо, ${newOrder.client}! Ваша заявка прийнята.`);
            orderForm.reset();
        });
    }
});

function logout() {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('currentUser');
    window.location.href = 'auth.html';
}