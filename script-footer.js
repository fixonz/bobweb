// Footer copy button functionality
const copyContractBtnFooter = document.getElementById('copy-contract-btn-footer');
if (copyContractBtnFooter) {
  copyContractBtnFooter.addEventListener('click', () => {
    const address = '0xb7989D1b543A9bDD5251ae2417b7700F2F654aA0'; // Testnet contract
    navigator.clipboard.writeText(address).then(() => {
      const btn = copyContractBtnFooter;
      const originalText = btn.textContent;
      btn.textContent = 'Copied!';
      btn.style.background = 'rgba(255, 140, 0, 0.8)';
      setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = '';
      }, 2000);
    }).catch(err => {
      console.error('Failed to copy:', err);
    });
  });
}

