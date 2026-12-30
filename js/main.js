import {
  upgradeGrid,
  purificationShopGrid,
  resetButton,
  tempestButton,
  purchaseItemsButton,
  currentMoneyInput,
  currentLevelInput,
  nothingCurseInput,
  wishPerfectionInput,
  dependenceDelusionInput,
  arroganceConceitDelusionInput,
  playerCountInput,
  difficultySelect,
  partySizeSelect,
  curseSearchInput,
} from './dom.js';
import { fetchUpgrades, fetchCurses } from './data.js';
import {
  getCurrentSettings,
  setSharedGoldenGifts,
  setCurrentLevel,
  resetRunSettings,
  isSoloOrDuoSelected,
  syncPartySizeWithPlayerCount,
  clearWishPerfection,
  startWishPerfection,
  endWishPerfection,
  setTempest,
  resetLevel,
} from './settings.js';
import { catalog, ownedUpgrades, clearSelections, clampOwnedToMax } from './state.js';
import { getMaxStacks } from './rules.js';
import { saveState, loadState, clearSavedState } from './storage.js';
import { purchaseSelectedItems } from './cart.js';
import { renderAll } from './ui/render.js';
import { initHowToUseModal } from './ui/modal.js';
import { initShopPopout } from './ui/popout.js';
import { initUpdateCheck } from './updateCheck.js';

function render() {
  renderAll({ onOwnedChange: update, onSelectionChange: render });
}

function update() {
  render();
  saveState();
}

function resetAll() {
  clearSavedState();

  ownedUpgrades.clear();

  // Solo and duo runs start with a Paycheck.
  if (isSoloOrDuoSelected()) {
    ownedUpgrades.set('Paycheck', 1);
  }

  resetRunSettings();
  clearSelections();
  curseSearchInput.value = '';
  update();
}

function purchase() {
  const result = purchaseSelectedItems(getCurrentSettings());

  if (!result) {
    return;
  }

  setSharedGoldenGifts(0);
  setCurrentLevel(result.nextLevel);
  clearWishPerfection();
  update();
}

async function loadUpgrades() {
  try {
    catalog.upgrades = await fetchUpgrades();
    loadState();
    syncPartySizeWithPlayerCount();
    render();
  } catch (error) {
    console.error('Failed to load upgrades:', error);
    upgradeGrid.innerHTML = '<p>Could not load upgrades.</p>';
  }
}

async function loadCurses() {
  try {
    catalog.curses = await fetchCurses();
    render();
  } catch (error) {
    console.error('Failed to load curses:', error);
    purificationShopGrid.innerHTML = '<p>Could not load curses.</p>';
  }
}

// Wished Perfection changes the current level back, can be reverted by untoggling.
wishPerfectionInput.addEventListener('input', () => {
  if (wishPerfectionInput.checked) {
    startWishPerfection();
  } else {
    endWishPerfection();
  }

  update();
});

[currentMoneyInput, currentLevelInput, nothingCurseInput, dependenceDelusionInput, difficultySelect, partySizeSelect].forEach((input) => {
  input.addEventListener('input', update);
});

arroganceConceitDelusionInput.addEventListener('input', () => {
  const settings = getCurrentSettings();
  clampOwnedToMax((upgrade) => getMaxStacks(upgrade, settings));
  update();
});

curseSearchInput.addEventListener('input', render);


playerCountInput.addEventListener('input', () => {
  syncPartySizeWithPlayerCount();
  update();
});

// Clicking highlights the whole number
[currentLevelInput, playerCountInput].forEach((input) => {
  input.addEventListener('click', () => input.select());
});

resetButton.addEventListener('click', resetAll);
tempestButton.addEventListener('click', () => {
  setTempest(!getCurrentSettings().tempest);
  resetLevel();

  // The Tempest only exists on Standard for now.
  if (getCurrentSettings().tempest) {
    difficultySelect.value = 'Standard';
  }

  update();
});
purchaseItemsButton.addEventListener('click', purchase);
initHowToUseModal();
initShopPopout();
initUpdateCheck();

loadUpgrades();
loadCurses();
