import {
  currentMoneyInput,
  currentLevelInput,
  difficultySelect,
  playerCountInput,
  partySizeSelect,
  nothingCurseInput,
  wishPerfectionInput,
  dependenceDelusionInput,
  arroganceConceitDelusionInput,
  tempestButton,
} from './dom.js';
import { getPreviousShopLevel } from './rules.js';

function readPlayerCount() {
  return Math.max(1, Number(playerCountInput.value) || 1);
}

// Snapshot of the run settings from the inputs at the top of the page.
export function getCurrentSettings() {
  return {
    currentMoney: Number(currentMoneyInput.value) || 0,
    currentLevel: Number(currentLevelInput.value) || 1,
    difficulty: difficultySelect.value,
    playerCount: readPlayerCount(),
    partySize: partySizeSelect.value,
    nothingCurse: nothingCurseInput.checked,
    wishPerfection: wishPerfectionInput.checked,
    levelBeforeWishPerfection,
    wishPerfectionLevel,
    dependenceDelusion: dependenceDelusionInput.checked,
    arroganceConceitDelusion: arroganceConceitDelusionInput.checked,
    tempest: tempestButton.getAttribute('aria-pressed') === 'true',
  };
}

export function applySettings(state) {
  setSharedGoldenGifts(state.currentMoney ?? 0);
  currentLevelInput.value = state.currentLevel ?? '';
  difficultySelect.value = state.difficulty ?? 'Standard';
  partySizeSelect.value = state.partySize ?? 'solo';
  playerCountInput.value = state.playerCount ?? '';
  nothingCurseInput.checked = Boolean(state.nothingCurse);
  wishPerfectionInput.checked = Boolean(state.wishPerfection);
  levelBeforeWishPerfection = state.wishPerfection ? state.levelBeforeWishPerfection ?? null : null;
  wishPerfectionLevel = state.wishPerfection ? state.wishPerfectionLevel ?? null : null;
  dependenceDelusionInput.checked = Boolean(state.dependenceDelusion);
  arroganceConceitDelusionInput.checked = Boolean(state.arroganceConceitDelusion);
  setTempest(Boolean(state.tempest));
}

export function setTempest(enabled) {
  tempestButton.setAttribute('aria-pressed', String(enabled));
}

export function setSharedGoldenGifts(value) {
  const amount = Math.max(0, value);
  currentMoneyInput.value = amount === 0 ? '' : String(amount);
}

export function setCurrentLevel(level) {
  currentLevelInput.value = level;
}

// The Altar of Perfection only spawns on shop levels and wish gives an extra shop on the next level
// (e.g. after buying at 15 the calculator is on 18, but the extra shop is on 16).
// While the toggle is on, the level is moved there.
let levelBeforeWishPerfection = null;
let wishPerfectionLevel = null;

export function startWishPerfection() {
  const level = Number(currentLevelInput.value) || 1;
  levelBeforeWishPerfection = level;
  wishPerfectionLevel = Math.max(1, getPreviousShopLevel(level, getCurrentSettings().tempest) + 1);
  currentLevelInput.value = wishPerfectionLevel;
}

// Unchecking the toggle puts the level back, unless it was changed by hand in the meantime.
export function endWishPerfection() {
  if (levelBeforeWishPerfection !== null && Number(currentLevelInput.value) === wishPerfectionLevel) {
    currentLevelInput.value = levelBeforeWishPerfection;
  }

  levelBeforeWishPerfection = null;
  wishPerfectionLevel = null;
}

// Wished Perfection's discount only lasts for one shop.
export function clearWishPerfection() {
  wishPerfectionInput.checked = false;
  levelBeforeWishPerfection = null;
  wishPerfectionLevel = null;
}

// The first shop is on level 3, or level 2 in The Tempest.
export function resetLevel() {
  setCurrentLevel(getCurrentSettings().tempest ? 2 : 3);
}

export function resetRunSettings() {
  setSharedGoldenGifts(0);
  resetLevel();
  nothingCurseInput.checked = false;
  clearWishPerfection();
  dependenceDelusionInput.checked = false;
  arroganceConceitDelusionInput.checked = false;
}

export function isSoloOrDuoSelected() {
  return partySizeSelect.value === 'solo' || partySizeSelect.value === 'duo';
}

// Bump the party size up when the player count no longer fits it.
export function syncPartySizeWithPlayerCount() {
  const playerCount = readPlayerCount();
  const currentPartySize = partySizeSelect.value;

  if (playerCount > 8 && currentPartySize === 'party') {
    partySizeSelect.value = 'party-plus';
    return;
  }

  if (playerCount > 1 && currentPartySize === 'solo') {
    partySizeSelect.value = 'duo';
  }

  if (playerCount > 2 && currentPartySize === 'duo') {
    partySizeSelect.value = 'party';
  }
}
