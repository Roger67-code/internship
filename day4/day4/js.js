
class SmartStoreApp {
    constructor() {
        this.products = [
            { id: "P1", name: "Wireless Mouse", category: "Electronics", quantity: 25, price: 29.99 },
            { id: "P2", name: "Office Chair", category: "Furniture", quantity: 12, price: 149.99 },
            { id: "P3", name: "Notebook A4", category: "Stationery", quantity: 100, price: 2.49 }
        ];
        this.init();
    }

    init() {
        this.bindEvents();
        this.renderTable();
        this.updateStats();
        this.updateQuickStats();
    }

    bindEvents() {
        document.querySelectorAll('.nav-btn').forEach(btn =>
            btn.addEventListener('click', e => this.showSection(e.target.dataset.section))
        );

        document.getElementById('addForm').onsubmit = e => this.addProduct(e);
        document.getElementById('updateForm').onsubmit = e => this.updateProduct(e);
        document.getElementById('removeForm').onsubmit = e => this.removeProduct(e);
        document.getElementById('updateSearchId').oninput = () => this.searchUpdate();
        document.getElementById('searchInput').oninput = () => this.searchProducts();
        document.getElementById('removeId').oninput = () => this.previewRemove();
    }

    showSection(id) {
        document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        document.getElementById(id).classList.add('active');
        event.target.classList.add('active');
        this.resetForms();
        if (id === 'dashboard') {
            this.renderTable();
            this.updateStats();
        }
    }

    renderTable(filtered = this.products) {
        const tbody = document.getElementById('tableBody');
        tbody.innerHTML = filtered.map(p => `
            <tr>
                <td><strong>${p.id}</strong></td>
                <td>${p.name}</td>
                <td>${p.category}</td>
                <td>${p.quantity}</td>
                <td>$${p.price.toFixed(2)}</td>
                <td>$${(p.quantity * p.price).toFixed(2)}</td>
                <td>
                    <button class="btn btn-edit" onclick="app.editProduct('${p.id}')">Edit</button>
                    <button class="btn btn-delete" onclick="app.deleteProduct('${p.id}')">Delete</button>
                </td>
            </tr>
        `).join('');
    }

    updateStats() {
        document.getElementById('totalProducts').textContent = this.products.length;
        document.getElementById('totalValue').textContent =
            '$' + this.products.reduce((s, p) => s + p.quantity * p.price, 0).toFixed(2);
        this.updateQuickStats();
    }

    updateQuickStats() {
        document.getElementById('quickTotal').textContent = this.products.length;
        document.getElementById('quickValue').textContent =
            this.products.reduce((s, p) => s + p.quantity * p.price, 0).toFixed(2);
    }

    searchProducts() {
        const q = document.getElementById('searchInput').value.toLowerCase();
        const filtered = this.products.filter(p =>
            p.id.toLowerCase().includes(q) || p.name.toLowerCase().includes(q)
        );
        this.renderTable(filtered);
    }

    addProduct(e) {
        e.preventDefault();
        this.clearErrors('add');

        const data = {
            id: document.getElementById('addId').value.trim(),
            name: document.getElementById('addName').value.trim(),
            category: document.getElementById('addCategory').value.trim(),
            quantity: +document.getElementById('addQty').value,
            price: +document.getElementById('addPrice').value
        };

        if (!data.id || this.products.find(p => p.id === data.id))
            return this.showError('addIdError', data.id ? 'ID exists' : 'ID required');
        if (!data.name) return this.showError('addNameError', 'Name required');
        if (!data.category) return this.showError('addCategoryError', 'Category required');
        if (data.quantity <= 0) return this.showError('addQtyError', 'Quantity > 0');
        if (data.price <= 0) return this.showError('addPriceError', 'Price > 0');

        this.products.push(data);
        e.target.reset();
        this.showSuccess('addSuccess');
        this.updateStats();
    }

    searchUpdate() {
        const id = document.getElementById('updateSearchId').value.trim();
        const p = this.products.find(product => product.id === id);
        const fields = document.getElementById('updateFields');
        document.getElementById('updateNotFound').style.display = 'none';

        if (p) {
            document.getElementById('updateName').value = p.name;
            document.getElementById('updateQty').value = p.quantity;
            document.getElementById('updatePrice').value = p.price;
            fields.style.display = 'block';
            document.getElementById('updateBtn').style.display = 'block';
        } else if (id) {
            fields.style.display = 'none';
            document.getElementById('updateBtn').style.display = 'none';
            document.getElementById('updateNotFound').style.display = 'block';
        }
    }

    updateProduct(e) {
        e.preventDefault();
        this.clearErrors('update');

        const id = document.getElementById('updateSearchId').value.trim();
        const idx = this.products.findIndex(p => p.id === id);
        const qty = +document.getElementById('updateQty').value;
        const price = +document.getElementById('updatePrice').value;

        if (idx === -1) return;
        if (qty <= 0) return this.showError('updateQtyError', 'Quantity > 0');
        if (price <= 0) return this.showError('updatePriceError', 'Price > 0');

        this.products[idx].quantity = qty;
        this.products[idx].price = price;
        this.showSuccess('updateSuccess');
        this.updateStats();
        e.target.reset();
        document.getElementById('updateFields').style.display = 'none';
    }

    deleteProduct(id) {
        this.products = this.products.filter(p => p.id !== id);
        this.showSuccess('removeSuccess');
        this.updateStats();
        this.renderTable();
    }

    removeProduct(e) {
        e.preventDefault();
        this.clearErrors('remove');

        const id = document.getElementById('removeId').value.trim();
        const product = this.products.find(p => p.id === id);

        if (!product) {
            this.showError('removeError', 'Product not found');
            return;
        }

        this.deleteProduct(id);
        e.target.reset();
    }

    previewRemove() {
        const id = document.getElementById('removeId').value.trim();
        const preview = document.getElementById('removePreview');
        const product = this.products.find(p => p.id === id);

        if (product) {
            preview.innerHTML = `
                <div style="background:#fef3c7;padding:1rem;border-radius:8px;">
                    <strong>✅ ${product.name}</strong> ($${product.price.toFixed(2)})
                    <br><button class="btn btn-delete" onclick="app.deleteProduct('${id}')" style="margin-top:8px;">
                        🗑️ Delete Now
                    </button>
                </div>
            `;
            preview.style.display = 'block';
        } else {
            preview.style.display = 'none';
        }
    }

    editProduct(id) {
        this.showSection('update');
        document.getElementById('updateSearchId').value = id;
        setTimeout(this.searchUpdate.bind(this), 150);
    }

    showError(id, msg) {
        const el = document.getElementById(id);
        el.textContent = msg;
        el.classList.add('show');
    }

    clearErrors(prefix) {
        document.querySelectorAll(`[id*="${prefix}Error"]`).forEach(el => {
            el.classList.remove('show');
            el.textContent = '';
        });
    }

    showSuccess(id) {
        const el = document.getElementById(id);
        el.style.display = 'block';
        setTimeout(() => el.style.display = 'none', 3500);
    }

    resetForms() {
        document.querySelectorAll('form').forEach(f => f.reset());
        document.getElementById('updateFields').style.display = 'none';
        document.getElementById('removePreview').style.display = 'none';
        document.getElementById('updateBtn').style.display = 'none';
        this.clearErrors('');
    }
}

const app = new SmartStoreApp();