import { shopSection, altarShopSection, purificationShopSection, purchaseItemsButton } from '../dom.js';
import { ALTAR_SHOP_MIN_LEVEL, PURIFICATION_SHOP_MIN_LEVEL, getUnlockLevel } from '../rules.js';
import { getCurrentSettings } from '../settings.js';
import { catalog } from '../state.js';
import { pruneInvalidShopSelections, canPurchaseSelectedItems } from '../cart.js';
import { renderOwnedGrid } from './ownedGrid.js';
import { renderShop } from './shop.js';
import { renderAltarShop } from './altarShop.js';
import { renderPurificationShop } from './purificationShop.js';
import { refreshTooltip } from './tooltip.js';

function updateShopLock(section, normalLevel, settings) {
  const unlockLevel = getUnlockLevel(normalLevel, settings.tempest);

  section.classList.toggle('shop-locked', settings.currentLevel < unlockLevel);
  section.querySelector('.shop-lock-note').textContent = `Available at level ${unlockLevel}`;
}

// Redraws the whole page from current state.
// onOwnedChange runs after owned upgrades change (should save); onSelectionChange after shop picks change.
export function renderAll({ onOwnedChange, onSelectionChange }) {
  const settings = getCurrentSettings();

  // The shop can be in the pop-out window, which has its own document.
  [document, shopSection.ownerDocument].forEach((page) => {
    page.documentElement.classList.toggle('tempest', settings.tempest);
  });

  updateShopLock(altarShopSection, ALTAR_SHOP_MIN_LEVEL, settings);
  updateShopLock(purificationShopSection, PURIFICATION_SHOP_MIN_LEVEL, settings);

  pruneInvalidShopSelections(settings);

  renderOwnedGrid(catalog.upgrades, settings, onOwnedChange);
  renderShop(catalog.upgrades, settings, onSelectionChange);
  renderAltarShop(settings, onSelectionChange);
  renderPurificationShop(catalog.curses, settings, onSelectionChange);

  purchaseItemsButton.disabled = !canPurchaseSelectedItems(settings);

  refreshTooltip();
}
