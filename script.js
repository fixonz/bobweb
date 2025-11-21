const bobber = document.getElementById('svg-bobber');
const bobberUnderwater = document.getElementById('svg-bobber-underwater');
const rippleFront = document.getElementById('svg-ripple-front');
const rippleBack = document.getElementById('svg-ripple-back');
const water = document.getElementById('svg-foreWater');
const resultDiv = document.getElementById('result');
const connectBtn = document.getElementById('connectBtn');
const walletInput = document.getElementById('walletInput');
const eligibleOverlay = document.getElementById('eligible-overlay');
const eligibleWalletText = document.getElementById('eligibleWallet');
const fishingRod = document.getElementById('fishing-rod');
const bobCharacter = document.querySelector('.bob-character');

// Audio objects
const castRodSound = new Audio('public/sounds/castRod.mp3');
const bobberSound = new Audio('public/sounds/bobber.mp3');

// Footer copy button
const copyContractBtnFooter = document.getElementById('copy-contract-btn-footer');
if (copyContractBtnFooter) {
  copyContractBtnFooter.addEventListener('click', () => {
    const address = '0x0000000000000000000000000000000000000000'; // TODO: Get from config
    navigator.clipboard.writeText(address).then(() => {
      const btn = copyContractBtnFooter;
      const originalText = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => {
        btn.textContent = originalText;
      }, 2000);
    });
  });
}

const fishes = ['🐟', '🐠', '🦈', '🐡', '🐬'];
const tiers = ['Bobfather', 'Bobliever', 'Giga', 'Fren of the', 'Intern', 'Recruit'];
let eligibleWallets = [];

fetch('eligible-wallets.json')
  .then((res) => res.json())
  .then((data) => {
    if (data && Array.isArray(data.wallets)) {
      eligibleWallets = data.wallets;
    }
  })
  .catch(() => {
    eligibleWallets = [];
  });

function getRandomFish() {
  return fishes[Math.floor(Math.random() * fishes.length)];
}

function getRandomTier() {
  return tiers[Math.floor(Math.random() * tiers.length)];
}

// Check eligibility against JSON list
function checkEligibility(wallet) {
  if (!wallet) return false;
  const normalized = wallet.trim().toLowerCase();
  return eligibleWallets.some(
    (w) => typeof w === 'string' && w.trim().toLowerCase() === normalized,
  );
}

function setBobberState(state) {
  bobber.classList.remove('idle', 'checking', 'nibble', 'pull', 'cast');
  if (bobberUnderwater) {
    bobberUnderwater.classList.remove('idle', 'checking', 'nibble', 'pull', 'cast');
  }
  
  // Update rod state for bending effect
  if (fishingRod) {
    fishingRod.classList.remove('rod-pulling', 'rod-idle', 'rod-checking');
    if (state === 'pull') {
      fishingRod.classList.add('rod-pulling');
    } else if (state === 'checking' || state === 'nibble') {
      fishingRod.classList.add('rod-checking');
    } else {
      fishingRod.classList.add('rod-idle');
    }
  }
  
  if (state) {
    bobber.classList.add(state);
    if (bobberUnderwater) {
      bobberUnderwater.classList.add(state);
    }
  }
}

function triggerRipple(strength) {
  const cls = strength === 'strong' ? 'ripple-strong' : 'ripple-soft';
  [rippleFront, rippleBack].forEach((el) => {
    if (!el) return;
    el.classList.remove('ripple-soft', 'ripple-strong', 'idle');
    // force reflow so the animation can restart
    void el.offsetWidth;
    el.classList.add(cls);
    
    // Return to idle after animation completes
    setTimeout(() => {
      el.classList.remove('ripple-soft', 'ripple-strong');
      el.classList.add('idle');
    }, strength === 'strong' ? 1000 : 700);
  });
}

connectBtn.addEventListener('click', () => {
  connectBtn.disabled = true;
  connectBtn.textContent = 'Checking...';
  resultDiv.textContent = '';
  if (water) water.classList.remove('under');
  
  // Hide fishing rod initially, then show it magically
  if (fishingRod) {
    fishingRod.classList.add('hidden');
    // Show rod with a slight delay for magical appearance
    setTimeout(() => {
      fishingRod.classList.remove('hidden');
      // Play rod cast sound
      if (castRodSound) {
        castRodSound.currentTime = 0;
        castRodSound.play().catch(() => {
          // Ignore autoplay errors
        });
      }
    }, 50);
  }

  // TODO: hook real wallet connect here
  // await connectWallet();

  // Start checking immediately (bobber already in position)
  setBobberState('checking');
  triggerRipple('soft');

  setTimeout(() => {
    const wallet = (walletInput?.value || '').trim();
    const isEligible = checkEligibility(wallet);

    if (isEligible) {
      // darker water + stronger ripple when caught
      if (water) water.classList.add('under');
      triggerRipple('strong');
      setBobberState('pull');
      
      // Play bobber splash sound at normal volume for eligible
      if (bobberSound) {
        bobberSound.volume = 1.0;
        bobberSound.currentTime = 0;
        bobberSound.play().catch(() => {
          // Ignore autoplay errors
        });
        // Stop after 1.5 seconds to only play the start bit
        setTimeout(() => {
          bobberSound.pause();
          bobberSound.currentTime = 0;
        }, 1500);
      }
      
      // Show Bob with eligible message after dramatic pull
      setTimeout(() => {
        const tier = getRandomTier();
        const displayWallet = wallet || 'Your wallet';
        const chatHeading = document.getElementById('chatHeading');

        if (chatHeading) {
          chatHeading.textContent = `ELIGIBLE! 🎉`;
        }
        if (eligibleWalletText) {
          eligibleWalletText.textContent =
            `${displayWallet} is eligible (Tier: ${tier} ${getRandomFish()})`;
        }
        // Change image to eligible version (bobtransparent.png)
        if (bobCharacter) {
          bobCharacter.src = 'public/images/bobtransparent.png';
        }
        if (eligibleOverlay) {
          eligibleOverlay.classList.remove('hidden');
          // Hide fishing rod when message appears
          if (fishingRod) {
            fishingRod.classList.add('hidden');
          }
          // auto-hide after chat bubble
          setTimeout(() => {
            eligibleOverlay.classList.add('hidden');
          }, 3000);
        }
      }, 900); // Show after bobber pulls down
    } else {
      // Do 3-4 nibbles before showing message
      const numNibbles = 3 + Math.floor(Math.random() * 2); // 3 or 4 nibbles
      let nibbleCount = 0;
      
      function doNibble() {
        nibbleCount++;
        setBobberState('nibble');
        triggerRipple('soft');
        
        // Play bobber splash sound at lower volume for ineligible (just the start bit - first 1.5 seconds)
        if (bobberSound) {
          bobberSound.volume = 0.4; // Lower volume for ineligible
          bobberSound.currentTime = 0;
          bobberSound.play().catch(() => {
            // Ignore autoplay errors
          });
          // Stop after 1.5 seconds to only play the start bit
          setTimeout(() => {
            bobberSound.pause();
            bobberSound.currentTime = 0;
          }, 1500);
        }
        
        setTimeout(() => {
          setBobberState('idle');
          
          if (nibbleCount < numNibbles) {
            // Wait a bit before next nibble
            setTimeout(() => {
              doNibble();
            }, 300);
          } else {
            // All nibbles done, show message
            resultDiv.innerHTML = '';
            
            // Show Bob with chat bubble for ineligible
            const chatHeading = document.getElementById('chatHeading');
            if (chatHeading) {
              chatHeading.textContent = 'Not Eligible Yet 🐟';
            }
            if (eligibleWalletText) {
              eligibleWalletText.textContent =
                wallet || 'Just a nibble...';
            }
            // Change image to not eligible version
            if (bobCharacter) {
              bobCharacter.src = 'public/images/noteligible.png';
            }
            if (eligibleOverlay) {
              eligibleOverlay.classList.remove('hidden');
              // Hide fishing rod when message appears
              if (fishingRod) {
                fishingRod.classList.add('hidden');
              }
              // auto-hide after chat bubble
              setTimeout(() => {
                eligibleOverlay.classList.add('hidden');
              }, 3000);
            }
            
            // Re-enable button after all nibbles complete
            connectBtn.disabled = false;
            connectBtn.textContent = 'Check';
          }
        }, 450); // Match nibble animation duration
      }
      
      // Start first nibble
      doNibble();
    }

    // Re-enable button after checking animation completes (for eligible wallets)
    if (isEligible) {
      connectBtn.disabled = false;
      connectBtn.textContent = 'Check';
    }
    // For ineligible, button is re-enabled after all nibbles complete (inside doNibble)
  }, 1600);
});
