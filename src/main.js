import './style.css';
import zxcvbn from 'zxcvbn';
import html2canvas from 'html2canvas';

const roastTemplates = {
  score0: [
    "Your password is so weak, it's basically a 'Welcome' mat for every bot in Russia.",
    "I've seen more security in a screen door during a category 5 hurricane.",
    "Did you let a goldfish choose this? Because it has about the same complexity.",
    "My grandmother's secret cookie recipe is better protected than your entire digital life.",
    "This password is the digital equivalent of leaving your front door wide open with a 'FREE TV' sign.",
    "Absolute garbage. If your security was a person, they'd be a cardboard cutout of a guard.",
    "Hackers don't even need to crack this. They just need to think about it for a second.",
    "Nothing? Wow, even hackers are disappointed in you.",
    "Bro... that's not a password, that's a whisper.",
    "This is what happens when you let autocorrect choose your life decisions.",
    "Weak sauce. I’ve seen stronger tea.",
    "My 5-year-old nephew's password is harder. And he uses crayons."
  ],
  score1: [
    "Slightly better than '123456', but not by much. Try putting some effort in for once.",
    "A script kiddie could crack this while eating a sandwich and playing Roblox.",
    "You're basically inviting the internet to your identity theft party. Hope you like paperwork.",
    "This password is like a bike lock made of dry pasta. Looks okay until someone touches it.",
    "It's better than nothing, but 'nothing' is a dangerously low bar to clear.",
    "You're like a bank with a glass vault. Everyone can see your stuff, and it's barely protected.",
    "This might survive a sneeze. A small one."
  ],
  score2: [
    "Dangerously average. You're the 'plain vanilla' of password security.",
    "It's okay, I guess. If you don't mind being hacked by a determined 12-year-old.",
    "You're halfway to being secure. And halfway to being completely vulnerable.",
    "This password is like a screen door on a submarine. It exists, but why?",
    "You're in the 'Participation Trophy' category of cybersecurity. Congratulations on trying.",
    "It's a password, sure. But so is 'hunter2'. Let that sink in for a second.",
    "Okay... you're trying. But hackers are still yawning.",
    "Medium. Like your life choices. Safe but boring.",
    "Not terrible. Not great. Schrödinger's password."
  ],
  score3: [
    "Actually decent. I'm almost impressed, which is a weird feeling for me.",
    "Not bad. It's like a real door with a real lock. Finally, some progress.",
    "You're getting warmer. But remember, hackers are getting faster too.",
    "A solid effort. You're now 'annoying' to hack instead of 'easy' to hack.",
    "You've clearly put some thought into this. Did you use a generator or just a very smart cat?",
    "I'm 80% sure I couldn't crack this in under a minute. That's a compliment.",
    "Finally some spine! Still crackable in a few days if you reuse it.",
    "Strong-ish. I respect the effort. Barely.",
    "This might survive a lunch break attack. Progress!"
  ],
  score4: [
    "Wow, a real password. Did you find this in a high-security museum?",
    "Finally, someone with more than two brain cells. Still, don't get cocky, kid.",
    "Impressive. It might actually take a supercomputer more than a day to ruin you.",
    "You're the 1%. The 1% that won't have their bank account drained this afternoon.",
    "This is so strong it's almost suspicious. Who are you hiding from? The NSA?",
    "I'm actually struggling to find an insult. That's how good it is. You absolute nerd.",
    "GOD MODE ACTIVATED. Even Rajinikanth would approve.",
    "This password laughs at quantum computers.",
    "You're basically unhackable. For now. Don't ruin it by writing it on a post-it."
  ]
};

const specialRoasts = {
  common: [
    "123456? You're literally in every data breach top 10. Congrats on being predictable.",
    "password? Original. Did you also name your dog 'Dog'?",
    "qwerty? Keyboard walk. Next you'll tell me your PIN is 2580.",
    "iloveyou? Aww, does your ex still have access?",
    "letmein? Security guards everywhere just facepalmed."
  ],
  keyboard: "Keyboard pattern detected. You're basically giving them the map.",
  numbersOnly: "Only numbers? That's not a password, that's your phone unlock code from 2005.",
  lettersOnly: "Letters only? My grandma's shopping list is more secure."
};

const scoreTitles = {
  score0: ["Absolute Garbage.", "Is This A Joke?", "Total Disaster.", "Hackers Love You."],
  score1: ["Pathetic.", "Try A Little Harder.", "Yikes.", "Meh."],
  score2: ["Boringly Average.", "Not Quite There.", "Almost Secure.", "Average Joe."],
  score3: ["Actually Decent.", "Getting Somewhere.", "Respectable.", "Solid Effort."],
  score4: ["Wait... Good?", "God-Tier.", "The Chosen One.", "Actually Secure?"]
};

const passwordInput = document.getElementById('password-input');
const roastBtn = document.getElementById('roast-btn');
const roastCard = document.getElementById('roast-card');
const roastTitle = document.getElementById('roast-title');
const roastText = document.getElementById('roast-text');
const strengthValue = document.getElementById('strength-value');
const crackTime = document.getElementById('crack-time');
const entropyScore = document.getElementById('entropy-score');
const wrongList = document.getElementById('wrong-list');
const improveList = document.getElementById('improve-list');
const strengthSegments = document.querySelectorAll('.segment');
const entropyCircle = document.getElementById('entropy-circle');

let lastPassword = '';
let currentScore = 0;

const duplicateRoasts = [
  "How many times will you check for this dabba password? Change it and check again!",
  "Are you hoping it'll magically get stronger? Spoilers: it won't.",
  "Still weak. Still pathetic. Change it already.",
  "I've already told you it's garbage. Repetition won't change the truth.",
  "Your finger is faster than your brain. Change the password first!",
  "Is this a glitch in the matrix or are you just that lazy?",
  "Error: User has zero creativity. Please update password to continue."
];

const strengthLevels = ['PATHETIC', 'WEAK', 'OKAYish', 'STRONG', 'GOD-LIKE'];
const strengthColors = ['#ff3e3e', '#ff9f43', '#f1c40f', '#2ecc71', '#00ffa3'];

function getRoast(pw, score) {
  const lower = pw.toLowerCase();
  
  // Special checks
  const commons = ['123456','12345678','password','qwerty','abc123','letmein','iloveyou','welcome','admin','monkey'];
  if (commons.some(c => lower.includes(c))) {
    return specialRoasts.common[Math.floor(Math.random() * specialRoasts.common.length)];
  }
  
  if (/qwerty|asdf|zxcv|qazwsx/i.test(lower)) return specialRoasts.keyboard;
  if (/^[0-9]+$/.test(pw)) return specialRoasts.numbersOnly;
  if (/^[a-zA-Z]+$/.test(pw)) return specialRoasts.lettersOnly;

  const templates = roastTemplates[`score${score}`];
  return templates[Math.floor(Math.random() * templates.length)];
}

function getTitle(score) {
  const titles = scoreTitles[`score${score}`];
  return titles[Math.floor(Math.random() * titles.length)];
}

function analyzePassword() {
  const password = passwordInput.value;
  if (!password) return;

  if (password === lastPassword) {
    roastTitle.innerText = "SERIOUSLY?";
    roastText.innerText = duplicateRoasts[Math.floor(Math.random() * duplicateRoasts.length)];
    return;
  }

  lastPassword = password;
  const result = zxcvbn(password);
  currentScore = result.score;

  // Show card & update face
  roastCard.classList.add('visible');
  updateReactionFace(currentScore);
  
  // Hide onboarding guide
  const welcomeHint = document.querySelector('.welcome-hint');
  if (welcomeHint) welcomeHint.style.display = 'none';
  shareBtn.style.display = 'inline-flex';

  // Update Roast
  roastTitle.innerText = getTitle(currentScore);
  roastText.innerText = getRoast(password, currentScore);

  // Update Stats
  strengthValue.innerText = strengthLevels[currentScore];
  strengthValue.style.color = strengthColors[currentScore];
  
  // Update Segments
  strengthSegments.forEach((seg, i) => {
    if (i <= currentScore) {
      seg.style.background = strengthColors[currentScore];
      seg.style.boxShadow = `0 0 10px ${strengthColors[currentScore]}44`;
    } else {
      seg.style.background = 'rgba(255,255,255,0.05)';
      seg.style.boxShadow = 'none';
    }
  });

  const entropy = Math.min(128, Math.round(result.guesses_log10 * 3.32)); 
  const offset = 283 - (entropy / 128) * 283;

  // Update all instances of entropy (desktop + cloned mobile)
  const allEntropyScores = document.querySelectorAll('#entropy-score');
  const allEntropyCircles = document.querySelectorAll('#entropy-circle');
  
  allEntropyScores.forEach(el => el.innerText = entropy);
  allEntropyCircles.forEach(el => {
    el.style.strokeDashoffset = offset;
    el.style.stroke = strengthColors[currentScore];
  });

  crackTime.innerText = result.crack_times_display.offline_fast_hashing_1e10_per_second.toUpperCase();
  crackTime.style.color = currentScore >= 3 ? '#00ffa3' : '#ff9f43';

  // Update all crack times
  document.querySelectorAll('#crack-time').forEach(el => {
    el.innerText = crackTime.innerText;
    el.style.color = crackTime.style.color;
  });

  // Update Feedback
  updateFeedback(result);
  
  // Sync to mobile
  syncStatsToMobile();
}

function syncStatsToMobile() {
  const desktopStats = document.querySelector('.desktop-sidebar .stats-grid');
  const mobileStatsContainer = document.getElementById('mobile-stats');
  if (desktopStats && mobileStatsContainer) {
    // Clone the desktop stats content into the mobile container
    mobileStatsContainer.innerHTML = desktopStats.innerHTML;
  }
}

function updateFeedback(result) {
  const allWrongLists = document.querySelectorAll('#wrong-list');
  const allImproveLists = document.querySelectorAll('#improve-list');

  allWrongLists.forEach(list => list.innerHTML = '');
  allImproveLists.forEach(list => list.innerHTML = '');

  const warnings = result.feedback.warning ? [result.feedback.warning] : [];
  if (result.password.length < 12) warnings.push("Too short. Size matters here.");
  if (!/[A-Z]/.test(result.password)) warnings.push("Lacks uppercase energy.");
  if (!/[0-9]/.test(result.password)) warnings.push("Numbers are your friends.");
  if (!/[^A-Za-z0-9]/.test(result.password)) warnings.push("No special characters? Boring.");

  warnings.forEach(warn => {
    allWrongLists.forEach(list => {
      const li = document.createElement('li');
      li.className = 'feedback-item';
      li.innerHTML = `<span class="icon-wrong">✕</span> ${warn}`;
      list.appendChild(li);
    });
  });

  const suggestions = result.feedback.suggestions.length > 0 ? result.feedback.suggestions : ["Keep it up, nerd."];
  suggestions.forEach(sug => {
    allImproveLists.forEach(list => {
      const li = document.createElement('li');
      li.className = 'feedback-item';
      li.innerHTML = `<span class="icon-correct">✓</span> ${sug}`;
      list.appendChild(li);
    });
  });
}

function updateReactionFace(score) {
  const mascotImg = document.querySelector('.mascot-container img');
  mascotImg.style.opacity = '0.5';
  setTimeout(() => {
    mascotImg.src = `/score${score}.png`;
    mascotImg.style.opacity = '1';
  }, 200);
}

const shareBtn = document.getElementById('share-btn');
const shareModal = document.getElementById('share-modal');
const closeModal = document.getElementById('close-modal');
const sharePreviewImage = document.getElementById('share-preview-image');
let currentShareBlob = null;

async function handleShare() {
  const shareCard = document.getElementById('share-card-template');
  const shareMascot = document.getElementById('share-mascot');
  const shareHeadline = document.getElementById('share-headline');
  const shareRoast = document.getElementById('share-roast');
  const shareCrackTime = document.getElementById('share-crack-time');
  const mascotImg = document.querySelector('.mascot-container img');

  // Show Modal and Loading
  shareModal.classList.add('active');
  sharePreviewImage.innerHTML = '<p style="font-size: 0.8rem; opacity: 0.7;">Generating your roast...</p>';

  // Populate Template
  shareMascot.src = mascotImg.src;
  shareHeadline.innerText = `STRENGTH: ${strengthLevels[currentScore]}`;
  shareHeadline.style.color = strengthColors[currentScore];
  shareRoast.innerText = roastText.innerText;
  shareCrackTime.innerText = document.querySelector('#crack-time').innerText;
  shareCrackTime.style.color = strengthColors[currentScore];

  // Wait for image to load
  await new Promise(resolve => {
    if (shareMascot.complete) resolve();
    else shareMascot.onload = resolve;
  });

  try {
    const canvas = await html2canvas(shareCard, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#0a0a0a'
    });
    
    currentShareBlob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    const imageUrl = URL.createObjectURL(currentShareBlob);
    
    // Show Preview
    sharePreviewImage.innerHTML = `<img src="${imageUrl}" alt="Share Preview">`;
  } catch (err) {
    console.error("Share generation failed:", err);
    sharePreviewImage.innerHTML = '<p>Failed to generate roast image. Try again.</p>';
  }
}

// Modal Actions
document.getElementById('modal-download').addEventListener('click', () => {
  if (!currentShareBlob) return;
  const link = document.createElement('a');
  link.href = URL.createObjectURL(currentShareBlob);
  link.download = `password-roast-${Date.now()}.png`;
  link.click();
});

document.getElementById('modal-twitter').addEventListener('click', () => {
  const tweetText = encodeURIComponent(`My password just got roasted: "${roastText.innerText.substring(0, 100)}..." \n\nCheck yours at ${window.location.href}`);
  window.open(`https://twitter.com/intent/tweet?text=${tweetText}`, '_blank');
});

document.getElementById('modal-copy').addEventListener('click', () => {
  navigator.clipboard.writeText(window.location.href).then(() => {
    const btn = document.getElementById('modal-copy');
    const originalText = btn.querySelector('span').innerText;
    btn.querySelector('span').innerText = "COPIED!";
    setTimeout(() => btn.querySelector('span').innerText = originalText, 2000);
  });
});

closeModal.addEventListener('click', () => {
  shareModal.classList.remove('active');
  currentShareBlob = null;
});

shareModal.addEventListener('click', (e) => {
  if (e.target === shareModal) {
    shareModal.classList.remove('active');
    currentShareBlob = null;
  }
});

shareBtn.addEventListener('click', handleShare);
roastBtn.addEventListener('click', analyzePassword);
passwordInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') analyzePassword();
});

// Mobile Screen Switching
const navItems = document.querySelectorAll('.nav-item');
const screens = document.querySelectorAll('.app-screen');

navItems.forEach(item => {
  item.addEventListener('click', () => {
    const screenId = item.getAttribute('data-screen');
    
    // Update Nav
    navItems.forEach(nav => nav.classList.remove('active'));
    item.classList.add('active');
    
    // Update Screen
    screens.forEach(screen => {
      screen.classList.remove('active');
      if (screen.id === screenId) {
        screen.classList.add('active');
      }
    });
    
    // If stats screen, sync again
    if (screenId === 'screen-stats') syncStatsToMobile();
    
    // Scroll to top of screen
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});

// Initial sync
syncStatsToMobile();

