// Presale page JavaScript
// TODO: Integrate with smart contract

const headerConnectBtn = document.getElementById('header-connect-btn');
const buyBtn = document.getElementById('buy-btn');
const purchaseAmount = document.getElementById('purchase-amount');
const maxBtn = document.getElementById('max-btn');
const walletInfo = document.getElementById('wallet-info');
const walletAddress = document.getElementById('wallet-address');
const walletBalance = document.getElementById('wallet-balance');
const contributionSection = document.getElementById('contribution-section');
const receiveAmount = document.getElementById('receive-amount');
const progressFill = document.getElementById('progress-fill');
const progressPercent = document.getElementById('progress-percent');

let connectedWallet = null;
let walletBalanceValue = 0;

// Presale configuration (TODO: Fetch from contract)
// MOCK DATA for preview
const presaleConfig = {
  price: 0.001, // $MON per token
  rate: 1000, // $BOB per $MON
  minPurchase: 0.001,
  maxPurchase: 5,
  goal: 50, // $MON
  startTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
  endTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
};

// Presale state (TODO: Fetch from contract)
// MOCK DATA for preview
const presaleState = {
  raised: 32.456, // $MON - mock data
  participants: 1247, // mock data
  status: 'active', // 'upcoming' | 'active' | 'ended'
  userContribution: 0, // Will be set when wallet connected
  userTokens: 0,
};

// Format time display
function formatTime(date) {
  if (!date) return '--:--:--';
  const now = new Date();
  const diff = date - now;
  if (diff < 0) return 'Ended';
  
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

// Update UI with presale data
function updatePresaleUI() {
  // Update stats
  document.getElementById('raised-amount').textContent = `${presaleState.raised.toFixed(3)} $MON`;
  document.getElementById('goal-amount').textContent = `${presaleConfig.goal} $MON`;
  document.getElementById('participants-count').textContent = presaleState.participants.toLocaleString();
  document.getElementById('presale-price').textContent = `${presaleConfig.price} $MON`;

  // Update times
  if (presaleConfig.startTime) {
    document.getElementById('start-time').textContent = formatTime(presaleConfig.startTime);
  }
  if (presaleConfig.endTime) {
    document.getElementById('end-time').textContent = formatTime(presaleConfig.endTime);
  }

  // Update progress
  const percent = Math.min((presaleState.raised / presaleConfig.goal) * 100, 100);
  progressFill.style.width = `${percent}%`;
  progressPercent.textContent = `${percent.toFixed(1)}%`;

  // Update status
  const statusBadge = document.getElementById('presale-status');
  statusBadge.textContent = presaleState.status.charAt(0).toUpperCase() + presaleState.status.slice(1);
  statusBadge.className = `status-badge status-${presaleState.status}`;

  // Update exchange rate
  document.getElementById('exchange-rate').textContent = `1 $MON = ${presaleConfig.rate.toLocaleString()} $BOB`;

  // Update contribution section
  if (connectedWallet && presaleState.userContribution > 0) {
    contributionSection.style.display = 'block';
    document.getElementById('your-invested').textContent = `${presaleState.userContribution.toFixed(4)} $MON`;
    document.getElementById('your-tokens').textContent = `${presaleState.userTokens.toFixed(2)} $BOB`;
  } else {
    contributionSection.style.display = 'none';
  }
}

// Calculate tokens to receive
function calculateTokens(ethAmount) {
  if (!ethAmount || isNaN(ethAmount) || ethAmount <= 0) {
    return 0;
  }
  return ethAmount * presaleConfig.rate;
}

// Update receive amount when input changes
purchaseAmount.addEventListener('input', (e) => {
  const amount = parseFloat(e.target.value) || 0;
  const tokens = calculateTokens(amount);
  receiveAmount.textContent = `${tokens.toFixed(2)} $BOB`;
  
  // Validate amount
  if (amount < presaleConfig.minPurchase) {
    buyBtn.disabled = true;
    buyBtn.textContent = `Minimum ${presaleConfig.minPurchase} $MON`;
  } else if (amount > presaleConfig.maxPurchase) {
    buyBtn.disabled = true;
    buyBtn.textContent = `Maximum ${presaleConfig.maxPurchase} $MON`;
  } else if (!connectedWallet) {
    buyBtn.disabled = true;
    buyBtn.textContent = 'Connect Wallet to Buy';
  } else if (presaleState.status !== 'active') {
    buyBtn.disabled = true;
    buyBtn.textContent = `Presale ${presaleState.status}`;
  } else {
    buyBtn.disabled = false;
    buyBtn.textContent = 'Buy $BOB';
  }
});

// MAX button
maxBtn.addEventListener('click', () => {
  if (connectedWallet) {
    const max = Math.min(walletBalanceValue * 0.99, presaleConfig.maxPurchase); // 99% of balance or max
    purchaseAmount.value = max.toFixed(4);
    purchaseAmount.dispatchEvent(new Event('input'));
  } else {
    purchaseAmount.value = presaleConfig.maxPurchase.toFixed(4);
    purchaseAmount.dispatchEvent(new Event('input'));
  }
});

// Wallet connection (TODO: Integrate with Web3/Ethers)
function connectWallet() {
  // Placeholder for wallet connection
  // TODO: Implement actual wallet connection (MetaMask, WalletConnect, etc.)
  
  if (typeof window.ethereum !== 'undefined') {
    // MetaMask available
    window.ethereum.request({ method: 'eth_requestAccounts' })
      .then((accounts) => {
        connectedWallet = accounts[0];
        updateWalletUI();
        // TODO: Fetch wallet balance and user contribution from contract
        fetchWalletData();
      })
      .catch((error) => {
        console.error('Wallet connection failed:', error);
      });
  } else {
    alert('Please install MetaMask or another Web3 wallet to continue.');
  }
}

function updateWalletUI() {
  if (connectedWallet) {
    const shortAddress = `${connectedWallet.slice(0, 6)}...${connectedWallet.slice(-4)}`;
    walletAddress.textContent = shortAddress;
    walletBalance.textContent = `${walletBalanceValue.toFixed(4)} ETH`;
    walletInfo.style.display = 'block';
    headerConnectBtn.textContent = shortAddress;
    headerConnectBtn.classList.add('connected');
  } else {
    walletInfo.style.display = 'none';
    headerConnectBtn.textContent = 'Connect Wallet';
    headerConnectBtn.classList.remove('connected');
  }
  
  // Update buy button state
  purchaseAmount.dispatchEvent(new Event('input'));
}

function fetchWalletData() {
  // TODO: Fetch actual balance and contribution from blockchain
  // For now, using placeholder data
  if (connectedWallet && window.ethereum) {
      window.ethereum.request({
      method: 'eth_getBalance',
      params: [connectedWallet, 'latest']
    })
    .then((balance) => {
      walletBalanceValue = parseInt(balance, 16) / 1e18;
      walletBalance.textContent = `${walletBalanceValue.toFixed(4)} $MON`;
    })
    .catch((error) => {
      console.error('Failed to fetch balance:', error);
    });
  }
}

// Purchase function (TODO: Integrate with smart contract)
function buyTokens() {
  const amount = parseFloat(purchaseAmount.value);
  
  if (!amount || amount < presaleConfig.minPurchase || amount > presaleConfig.maxPurchase) {
    alert('Invalid purchase amount');
    return;
  }

  if (!connectedWallet) {
    connectWallet();
    return;
  }

  if (presaleState.status !== 'active') {
    alert(`Presale is ${presaleState.status}`);
    return;
  }

  // TODO: Call smart contract purchase function
  // For now, just updating UI
  buyBtn.disabled = true;
  buyBtn.textContent = 'Processing...';

  // Simulate transaction (replace with actual contract call)
  setTimeout(() => {
    // Update state (in real implementation, this comes from contract events)
    presaleState.raised += amount;
    presaleState.participants += 1;
    presaleState.userContribution += amount;
    presaleState.userTokens += calculateTokens(amount);
    
    updatePresaleUI();
    purchaseAmount.value = '';
    buyBtn.disabled = false;
    buyBtn.textContent = 'Buy $BOB';
    
    // Show success message
    alert(`Successfully purchased ${calculateTokens(amount).toFixed(2)} $BOB!`);
  }, 2000);
}

// Event listeners
headerConnectBtn.addEventListener('click', connectWallet);
buyBtn.addEventListener('click', buyTokens);

// Copy contract address
document.getElementById('copy-contract-btn')?.addEventListener('click', () => {
  const address = '0x0000000000000000000000000000000000000000'; // TODO: Get from config
  navigator.clipboard.writeText(address).then(() => {
    const btn = document.getElementById('copy-contract-btn');
    const originalText = btn.textContent;
    btn.textContent = 'Copied!';
    setTimeout(() => {
      btn.textContent = originalText;
    }, 2000);
  });
});

// Initialize
updatePresaleUI();

// TODO: Set up contract listeners for real-time updates
// TODO: Fetch presale status, times, and user data from contract on load

