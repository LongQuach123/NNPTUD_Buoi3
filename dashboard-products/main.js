const API = 'https://api.escuelajs.co/api/v1/products';

let products = [];
let filtered = [];
let currentPage = 1;
let pageSize = 10;
let sortField = '';
let sortAsc = true;

const modal = new bootstrap.Modal(document.getElementById('productModal'));

async function loadProducts() {
    const res = await fetch(API);
    products = await res.json();
    filtered = [...products];
    render();
}

function render() {
    pageSize = +document.getElementById('pageSize').value;

    let data = [...filtered];

    if (sortField) {
        data.sort((a, b) =>
            sortAsc
                ? a[sortField] > b[sortField] ? 1 : -1
                : a[sortField] < b[sortField] ? 1 : -1
        );
    }

    const start = (currentPage - 1) * pageSize;
    const pageData = data.slice(start, start + pageSize);

    const tbody = document.getElementById('productTable');
    tbody.innerHTML = '';

    pageData.forEach(p => {
        const tr = document.createElement('tr');
        tr.title = p.description;
        tr.onclick = () => openModal(p);

        tr.innerHTML = `
            <td>#${p.id}</td>
            <td>${p.title}</td>
            <td>$${p.price}</td>
            <td>${p.category?.name || ''}</td>
            <td>
                <img class="product-img"
                     src="${p.images?.[0] || ''}"
                     onerror="this.src='https://via.placeholder.com/60x60?text=No+Image'">
            </td>
        `;
        tbody.appendChild(tr);
    });

    renderPages(data.length);
}

function renderPages(total) {
    const pages = Math.ceil(total / pageSize);
    const container = document.getElementById('pageNumbers');
    container.innerHTML = '';

    for (let i = 1; i <= pages; i++) {
        container.innerHTML += `
            <button class="btn btn-sm ${i === currentPage ? 'btn-primary' : 'btn-outline-primary'} me-1"
                onclick="goPage(${i})">${i}</button>
        `;
    }
}

function goPage(p) {
    currentPage = p;
    render();
}

function jumpToPage() {
    const p = +document.getElementById('jumpPage').value;
    if (p > 0) {
        currentPage = p;
        render();
    }
}

function sortBy(field) {
    sortAsc = sortField === field ? !sortAsc : true;
    sortField = field;
    render();
}

document.getElementById('searchInput').oninput = e => {
    const v = e.target.value.toLowerCase();
    filtered = products.filter(p => p.title.toLowerCase().includes(v));
    currentPage = 1;
    render();
};

function openModal(p) {
    document.getElementById('productId').value = p.id || '';
    title.value = p.title || '';
    price.value = p.price || '';
    description.value = p.description || '';
    categoryId.value = p.category?.id || '';
    image.value = p.images?.[0] || '';
    modal.show();
}

function openCreateModal() {
    openModal({});
}

async function saveProduct() {
    const id = productId.value;

    const data = {
        title: title.value,
        price: +price.value,
        description: description.value,
        categoryId: +categoryId.value,
        images: [image.value]
    };

    await fetch(id ? `${API}/${id}` : API, {
        method: id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    modal.hide();
    loadProducts();
}

function exportCSV() {
    let csv = 'ID,Title,Price,Category\n';
    filtered.forEach(p => {
        csv += `${p.id},"${p.title}",${p.price},"${p.category?.name}"\n`;
    });

    const blob = new Blob([csv]);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'products.csv';
    a.click();
}

document.getElementById('pageSize').onchange = () => {
    currentPage = 1;
    render();
};

loadProducts();
