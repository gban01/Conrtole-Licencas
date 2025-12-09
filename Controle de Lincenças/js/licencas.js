// licencas.js
// Gerencia localStorage, listagem, filtros, edição e exclusão.

const LS_KEY = 'licencas_projeto_v1';

function loadLicencas() {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : [];
}

function saveAll(lics) {
    localStorage.setItem(LS_KEY, JSON.stringify(lics));
}

function saveLicenca(lic) {
    const arr = loadLicencas();
    const idx = arr.findIndex(x => x.id === lic.id);
    if (idx >= 0) { arr[idx] = lic; }
    else arr.push(lic);
    saveAll(arr);
}

function deleteLicenca(id) {
    let arr = loadLicencas();
    arr = arr.filter(x => x.id !== id);
    saveAll(arr);
    renderTable();
}

function checkAndNormalizeStatus(lic) {
    const hoje = new Date();
    const validade = lic.validade ? new Date(lic.validade) : null;
    if (validade && validade < startOfDay(hoje)) {
        lic.status = 'Vencida';
    }
    return lic;
}

function startOfDay(d) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

// --- Render da tabela ---
function renderTable() {
    const tabela = document.querySelector('#tabela-licencas tbody');
    if (!tabela) return;
    const arr = loadLicencas().map(checkAndNormalizeStatus);

    const search = (document.getElementById('search')?.value || '').toLowerCase();
    const filter = document.getElementById('filterStatus')?.value || 'all';
    const sortBy = document.getElementById('sortBy')?.value || 'validade-asc';

    let filtered = arr.filter(l => {
        if (filter !== 'all' && l.status !== filter) return false;
        if (!search) return true;
        return (l.nome + ' ' + l.orgao + ' ' + l.responsavel + ' ' + l.numero).toLowerCase().includes(search);
    });

    filtered.sort((a, b) => {
        if (sortBy === 'validade-asc') return (new Date(a.validade) || 0) - (new Date(b.validade) || 0);
        if (sortBy === 'validade-desc') return (new Date(b.validade) || 0) - (new Date(a.validade) || 0);
        if (sortBy === 'nome-asc') return a.nome.localeCompare(b.nome);
        if (sortBy === 'nome-desc') return b.nome.localeCompare(a.nome);
        return 0;
    });

    tabela.innerHTML = '';
    const tpl = document.getElementById('row-template');
    filtered.forEach(lic => {
        const tr = tpl.content.cloneNode(true).querySelector('tr');
        tr.querySelector('.td-nome').textContent = lic.nome;
        tr.querySelector('.td-numero').textContent = lic.numero;
        tr.querySelector('.td-orgao').textContent = lic.orgao;
        tr.querySelector('.td-validade').textContent = (lic.validade) ? formatDate(lic.validade) : '-';
        tr.querySelector('.td-responsavel').textContent = lic.responsavel;

        const statusTd = tr.querySelector('.td-status');
        const span = document.createElement('span');
        span.className = `status-chip status-${lic.status}`;
        span.textContent = lic.status;
        statusTd.appendChild(span);

        // ========= AÇÕES =========
        const acoes = tr.querySelector('.td-acoes');

        const btnEdit = document.createElement('button');
        btnEdit.className = 'btn ghost';
        btnEdit.innerHTML = '<i class="bi bi-pencil-fill"></i>';
        btnEdit.title = 'Editar';
        btnEdit.style.marginRight = '6px';
        btnEdit.addEventListener('click', () => { goToEdit(lic.id); });

        const btnDel = document.createElement('button');
        btnDel.className = 'btn';
        btnDel.style.background = '#fff';
        btnDel.style.color = '#e74c3c';
        btnDel.innerHTML = '<i class="bi bi-trash-fill"></i>';
        btnDel.title = 'Excluir';
        btnDel.addEventListener('click', () => {
            if (confirm('Deseja realmente excluir esta licença?')) {
                deleteLicenca(lic.id);
            }
        });

        acoes.appendChild(btnEdit);
        acoes.appendChild(btnDel);
        // ==========================

        if (lic.status === 'Vencida') {
            tr.classList.add('row-vencida');
        }

        tabela.appendChild(tr);
    });
}

function goToEdit(id) {
    const arr = loadLicencas();
    const lic = arr.find(x => x.id === id);
    if (!lic) return alert('Licença não encontrada.');

    sessionStorage.setItem('editarLicenca', JSON.stringify(lic));
    window.location.href = 'registrar.html';
}

function formatDate(dStr) {
    const d = new Date(dStr);
    if (isNaN(d)) return dStr;
    return d.toLocaleDateString('pt-BR');
}

document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('#tabela-licencas')) {
        document.getElementById('search').addEventListener('input', renderTable);
        document.getElementById('filterStatus').addEventListener('change', renderTable);
        document.getElementById('sortBy').addEventListener('change', renderTable);
        renderTable();
    }

    const editData = sessionStorage.getItem('editarLicenca');
    if (editData && document.getElementById('form-licenca')) {
        const lic = JSON.parse(editData);
        document.getElementById('nome').value = lic.nome || '';
        document.getElementById('numero').value = lic.numero || '';
        document.getElementById('orgao').value = lic.orgao || '';
        document.getElementById('emissao').value = lic.emissao || '';
        document.getElementById('validade').value = lic.validade || '';
        document.getElementById('responsavel').value = lic.responsavel || '';
        document.getElementById('status').value = lic.status || 'Ativa';
        document.getElementById('observacoes').value = lic.observacoes || '';

        let hidden = document.getElementById('lic-id');
        if (!hidden) {
            hidden = document.createElement('input');
            hidden.type = 'hidden';
            hidden.id = 'lic-id';
            document.getElementById('form-licenca').appendChild(hidden);
        }
        hidden.value = lic.id;

        sessionStorage.removeItem('editarLicenca');
    }

    if (typeof window !== 'undefined') {
        const originalSave = window.saveLicenca;
        window.saveLicenca = function (lic) {
            const hidden = document.getElementById('lic-id');
            if (hidden && hidden.value) lic.id = hidden.value;
            if (typeof originalSave === 'function') originalSave(lic);
            if (hidden) hidden.remove();
        }
    }
});
