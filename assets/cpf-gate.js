/* Portao Leve por CPF (11 digitos + digitos verificadores) - sem envio para servidor */
(function () {
  function validarCPF(cpfRaw) {
    const cpf = (cpfRaw || '').replace(/\D/g, '');
    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
    let soma = 0;
    for (let i = 0; i < 9; i++) soma += parseInt(cpf.charAt(i), 10) * (10 - i);
    let resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(cpf.charAt(9), 10)) return false;
    soma = 0;
    for (let i = 0; i < 10; i++) soma += parseInt(cpf.charAt(i), 10) * (11 - i);
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    return resto === parseInt(cpf.charAt(10), 10);
  }

  function formatarCPF(v) {
    const d = (v || '').replace(/\D/g, '').slice(0, 11);
    return d
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  }

  window.DireitoAutistasCPF = {
    validar: validarCPF,
    formatar: formatarCPF,
    initGate: function (opts) {
      const gateId = opts?.gateId || 'cpf-gate';
      const contentId = opts?.contentId || 'portal-content';
      const gateEl = document.getElementById(gateId);
      const contentEl = document.getElementById(contentId);
      if (!gateEl || !contentEl) return;

      const saved = localStorage.getItem('da_cpf_valido');
      if (saved && validarCPF(saved)) {
        gateEl.style.display = 'none';
        contentEl.style.display = 'block';
        if (typeof opts?.onUnlock === 'function') opts.onUnlock(saved);
        return;
      }

      const input = gateEl.querySelector('#cpf-input');
      const err = gateEl.querySelector('#cpf-error');
      const form = gateEl.querySelector('#cpf-form');

      if (input) {
        input.addEventListener('input', () => {
          input.value = formatarCPF(input.value);
          if (err) err.textContent = '';
        });
      }

      if (form) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const digits = (input?.value || '').replace(/\D/g, '');
          if (!validarCPF(digits)) {
            if (err) err.textContent = 'Confira os 11 números do seu CPF (há um dígito incorreto).';
            input?.focus();
            return;
          }
          localStorage.setItem('da_cpf_valido', digits);
          gateEl.style.display = 'none';
          contentEl.style.display = 'block';
          if (typeof opts?.onUnlock === 'function') opts.onUnlock(digits);
        });
      }
    }
  };
})();
