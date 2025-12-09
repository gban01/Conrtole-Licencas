// validar.js
// Validação do formulário de registrar (client-side)
// Interage com licencas.js para salvar

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('form-licenca');
    if (!form) return;

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        clearErrors();

        const data = {
            id: cryptoRandomId(),
            nome: document.getElementById('nome').value.trim(),
            numero: document.getElementById('numero').value.trim(),
            orgao: document.getElementById('orgao').value.trim(),
            emissao: document.getElementById('emissao').value,
            validade: document.getElementById('validade').value,
            responsavel: document.getElementById('responsavel').value.trim(),
            status: document.getElementById('status').value,
            observacoes: document.getElementById('observacoes').value.trim(),
            criadoEm: new Date().toISOString()
        };

        // Validações
        let ok = true;
        if (!data.nome) { setError('nome', 'Informe o nome da licença.'); ok = false; }
        if (!data.numero) { setError('numero', 'Informe o número/identificador.'); ok = false; }
        if (!data.orgao) { setError('orgao', 'Informe o órgão emissor.'); ok = false; }
        if (!data.emissao) { setError('emissao', 'Informe a data de emissão.'); ok = false; }
        if (!data.validade) { setError('validade', 'Informe a data de validade.'); ok = false; }
        if (data.emissao && data.validade) {
            const eDt = new Date(data.emissao);
            const vDt = new Date(data.validade);
            if (vDt < eDt) { setError('validade', 'Data de validade anterior à emissão.'); ok = false; }
        }
        if (!data.responsavel) { setError('responsavel', 'Informe o responsável.'); ok = false; }

        if (!ok) return;

        // salvar via licencas.saveLicenca ( função definida em licencas.js )
        if (typeof saveLicenca === 'function') {
            saveLicenca(data);
            alert('Licença salva com sucesso!');
            form.reset();
            // redireciona para listagem
            window.location.href = 'licencas.html';
        } else {
            console.error('Função saveLicenca não encontrada.');
            alert('Erro interno: não foi possível salvar (função ausente).');
        }
    });

    function setError(fieldId, msg) {
        const el = document.querySelector(`[data-for="${fieldId}"]`);
        if (el) el.textContent = msg;
    }
    function clearErrors() {
        document.querySelectorAll('.error').forEach(s => s.textContent = '');
    }

    function cryptoRandomId() {
        // id curto suficiente para front-end
        return 'id-' + Math.random().toString(36).slice(2, 10);
    }
});
