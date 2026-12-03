// Party+ prices used to be divided by 1.125; the update removed that, so Party+ is now plain base * sqrt(players).
const PARTY_PLUS_DIVISOR = 1;
// Shop discounts add together: Nothing? (15%) and Wished Perfection (10%) give 25% off. Might be wrong
const NOTHING_CURSE_DISCOUNT = 0.15;
const WISH_PERFECTION_DISCOUNT = 0.1;

function getEffectivePartySize(playerCount, partySize) {
  if (playerCount > 8) {
    return 'party-plus';
  }

  return partySize;
}

export function shouldApplySoloPricing(playerCount, partySize) {
  return getEffectivePartySize(playerCount, partySize) === 'solo';
}

function shouldApplyPartyPlusDiscount(playerCount, partySize) {
  return getEffectivePartySize(playerCount, partySize) === 'party-plus' && playerCount > 1;
}

// Price of the next stack of an upgrade, before player-count scaling and discounts.
export function getBaseUpgradeCost(upgrade, owned, { playerCount, difficulty, partySize }) {
  const isSolo = shouldApplySoloPricing(playerCount, partySize);
  const isCasual = difficulty === 'Casual';
  const isExtreme = difficulty === 'Extreme';

  let stackCosts = upgrade.stackCosts;

  if (isSolo && isCasual && Array.isArray(upgrade.stackCostsSoloCasual)) {
    stackCosts = upgrade.stackCostsSoloCasual;
  } else if (isSolo && isExtreme && Array.isArray(upgrade.stackCostsSoloExtreme)) {
    stackCosts = upgrade.stackCostsSoloExtreme;
  } else if (isSolo && Array.isArray(upgrade.stackCostsSolo)) {
    stackCosts = upgrade.stackCostsSolo;
  } else if (isCasual && Array.isArray(upgrade.stackCostsCasual)) {
    stackCosts = upgrade.stackCostsCasual;
  } else if (isExtreme && Array.isArray(upgrade.stackCostsExtreme)) {
    stackCosts = upgrade.stackCostsExtreme;
  }

  if (Array.isArray(stackCosts) && owned < stackCosts.length) {
    return stackCosts[owned];
  }

  // Some upgrades have a separate price when a run is solo and casual or solo and extreme.
  if (isSolo && isCasual && upgrade.costSoloCasual != null) {
    return upgrade.costSoloCasual;
  }

  if (isSolo && isExtreme && upgrade.costSoloExtreme != null) {
    return upgrade.costSoloExtreme;
  }

  if (isSolo && upgrade.costSolo != null) {
    return upgrade.costSolo;
  }

  if (isCasual) {
    return upgrade.costCasual ?? upgrade.cost;
  }

  if (isExtreme) {
    return upgrade.costExtreme ?? upgrade.cost;
  }

  return upgrade.cost;
}

function applySoloPricing(price, upgrade, { playerCount, partySize, difficulty }) {
  if (!shouldApplySoloPricing(playerCount, partySize)) {
    return price;
  }

  // Upgrades with explicit solo prices already have the discount baked in.
  if (
    Array.isArray(upgrade.stackCostsSolo) ||
    upgrade.costSolo != null ||
    (difficulty === 'Casual' && (upgrade.costSoloCasual != null || Array.isArray(upgrade.stackCostsSoloCasual))) ||
    (difficulty === 'Extreme' && (upgrade.costSoloExtreme != null || Array.isArray(upgrade.stackCostsSoloExtreme)))
  ) {
    return price;
  }

  const soloDiscount = upgrade.soloDiscount ?? 0;
  return price * (1 - soloDiscount / 100);
}

// Final in-game price of the next stack of an upgrade.
export function getAdjustedCost(upgrade, owned, settings) {
  const { playerCount, partySize, nothingCurse, wishPerfection } = settings;

  let price = getBaseUpgradeCost(upgrade, owned, settings);

  price = applySoloPricing(price, upgrade, settings);
  price *= Math.sqrt(playerCount);

  if (shouldApplyPartyPlusDiscount(playerCount, partySize)) {
    price /= PARTY_PLUS_DIVISOR;
  }

  const discount = (nothingCurse ? NOTHING_CURSE_DISCOUNT : 0) + (wishPerfection ? WISH_PERFECTION_DISCOUNT : 0);
  price *= 1 - discount;

  return Math.ceil(price);
}
