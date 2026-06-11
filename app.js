/**
 * app.js - Urban Space
 * Handles sleek animations, multi-step branching form navigation, and Formsubmit.co submission
 */

const paths = {
  rent: ['step-0', 'step-rent-1', 'step-rent-2', 'step-rent-3', 'step-rent-4', 'step-success'],
  buy:  ['step-0', 'step-buy-1', 'step-buy-2', 'step-buy-3', 'step-buy-4', 'step-success']
};

let currentFlow = null; 
let currentStepIndex = 0; 
const form = document.getElementById('main-form');

// Elements
const typeRadios = document.querySelectorAll('input[name="property_type"]');
const btnStep0 = document.getElementById('btn-step0');
const progressFill = document.getElementById('progress-fill');
const stepText = document.getElementById('step-text');

// ── Flow Initialization ──────────────────────────────

typeRadios.forEach(radio => {
  radio.addEventListener('change', () => {
    currentFlow = radio.value === 'For Rent' ? 'rent' : 'buy';
    btnStep0.disabled = false;
  });
});

btnStep0.addEventListener('click', () => goToStep(1));

function getActivePath() {
  return currentFlow ? paths[currentFlow] : paths.rent; 
}

function updateProgress() {
  const maxSteps = 4; // Not counting success
  if (currentStepIndex === 0) {
    progressFill.style.width = '0%';
    stepText.textContent = `Setup`;
  } else if (currentStepIndex <= maxSteps) {
    const percent = (currentStepIndex / maxSteps) * 100;
    progressFill.style.width = `${percent}%`;
    stepText.textContent = `Step ${currentStepIndex} of ${maxSteps}`;
  } else {
    progressFill.style.width = `100%`;
    stepText.textContent = `Completed`;
  }
}

// ── Navigation Logic ────────────────────────────────

function goToStep(index) {
  const path = getActivePath();
  const currentSection = document.getElementById(path[currentStepIndex]);
  const nextSection = document.getElementById(path[index]);

  if (!currentSection || !nextSection) return;

  currentSection.classList.remove('active');
  nextSection.classList.add('active');

  currentStepIndex = index;
  updateProgress();
}

// Back Buttons
document.querySelectorAll('.btn-back').forEach(btn => {
  btn.addEventListener('click', () => {
    if (currentStepIndex > 0) {
      goToStep(currentStepIndex - 1);
    }
  });
});

// ── Validations ────────────────────────────────────

function validateStep(sectionId) {
  const section = document.getElementById(sectionId);
  if (!section) return false;

  const inputs = section.querySelectorAll('input[required], select[required]');
  let isValid = true;

  inputs.forEach(input => {
    if (input.type === 'radio') {
      const checked = section.querySelector(`input[name="${input.name}"]:checked`);
      if (!checked) isValid = false;
    } else if (input.type === 'file') {
      if (!input.files || input.files.length === 0) isValid = false;
    } else {
      if (!input.value.trim()) isValid = false;
    }
  });

  return isValid;
}

function setupStepNav(btnId, sectionId, nextIndex) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  btn.addEventListener('click', () => {
    if (validateStep(sectionId)) {
      goToStep(nextIndex);
    } else {
      btn.style.animation = 'shake 0.4s ease';
      setTimeout(() => btn.style.animation = '', 400);
    }
  });
}

// Attach listeners for Rent
setupStepNav('btn-rent-step1', 'step-rent-1', 2);
setupStepNav('btn-rent-step2', 'step-rent-2', 3);
setupStepNav('btn-rent-step3', 'step-rent-3', 4);

// Attach listeners for Buy
setupStepNav('btn-buy-step1', 'step-buy-1', 2);
setupStepNav('btn-buy-step2', 'step-buy-2', 3);
setupStepNav('btn-buy-step3', 'step-buy-3', 4);


// ── File Upload Listeners ────────────────────────

document.querySelectorAll('.file-input').forEach(input => {
  input.addEventListener('change', (e) => {
    const msg = input.parentElement.querySelector('.file-msg');
    if (e.target.files && e.target.files[0]) {
      msg.textContent = e.target.files[0].name;
      input.parentElement.style.borderColor = 'var(--primary)';
    } else {
      msg.textContent = 'Choose a file or drag it here';
    }
  });
});


// ── Submission Logic ──────────────────────────────

form.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const currentPath = getActivePath();
  const currentSectionId = currentPath[currentStepIndex];
  
  if (!validateStep(currentSectionId)) {
    const submitBtn = document.querySelector(`#${currentSectionId} .btn-submit`);
    if(submitBtn) {
      submitBtn.style.animation = 'shake 0.4s ease';
      setTimeout(() => submitBtn.style.animation = '', 400);
    }
    return;
  }

  submitApplication();
});

window.submitted = false;

function submitApplication() {
  const isRent = currentFlow === 'rent';
  const submitBtnId = isRent ? 'btn-rent-submit' : 'btn-buy-submit';
  const btnSubmit = document.getElementById(submitBtnId);

  btnSubmit.classList.add('loading');
  btnSubmit.disabled = true;

  const nameField = isRent ? document.getElementById('rent-name').value : document.getElementById('buy-name').value;
  document.getElementById('dynamic-subject').value = `Urban Space: New ${isRent ? 'Rental' : 'Purchase'} App — ${nameField}`;

  window.submitted = true;
  form.submit(); 

  // Fallback timeout in case iframe onload fails
  setTimeout(() => {
    if(window.submitted) {
      window.handleIframeLoad();
    }
  }, 4000);
}

window.handleIframeLoad = function() {
  if (!window.submitted) return;
  window.submitted = false;
  
  const isRent = currentFlow === 'rent';
  const nameField = isRent ? document.getElementById('rent-name').value : document.getElementById('buy-name').value;
  
  const submitBtnId = isRent ? 'btn-rent-submit' : 'btn-buy-submit';
  const btnSubmit = document.getElementById(submitBtnId);
  
  document.getElementById('success-name').textContent = nameField || 'Applicant';
  goToStep(5);
  fireConfetti();
  
  // Reset button state silently
  btnSubmit.classList.remove('loading');
  btnSubmit.disabled = false;
}

// ── Shake Animation ─────────────────────────────
const styleEl = document.createElement('style');
styleEl.innerHTML = `
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-4px); }
  50% { transform: translateX(4px); }
  75% { transform: translateX(-4px); }
}
`;
document.head.appendChild(styleEl);

// ── Confetti ────────────────────────────────────
function fireConfetti() {
  for(let i=0; i<30; i++) {
    const particle = document.createElement('div');
    particle.style.cssText = `
      position: fixed; top: -10px; left: ${Math.random() * 100}%;
      width: ${Math.random() * 8 + 4}px; height: ${Math.random() * 8 + 4}px; 
      background: hsl(${Math.random() * 360}, 100%, 60%);
      border-radius: ${Math.random() > 0.5 ? '50%' : '2px'}; 
      z-index: 9999; pointer-events: none;
      animation: fall ${Math.random() * 1.5 + 1.5}s linear forwards;
    `;
    document.body.appendChild(particle);
    setTimeout(() => particle.remove(), 3000);
  }
}

styleEl.innerHTML += `
@keyframes fall {
  to { transform: translateY(100vh) rotate(720deg); opacity: 0; }
}
`;

// ── Restart ─────────────────────────────────────
document.getElementById('btn-restart').addEventListener('click', () => {
  form.reset();
  currentFlow = null;
  document.querySelectorAll('.file-msg').forEach(el => el.textContent = 'Choose a file or drag it here');
  document.querySelectorAll('.file-drop-area').forEach(el => el.style.borderColor = '');
  btnStep0.disabled = true;
  goToStep(0);
});
