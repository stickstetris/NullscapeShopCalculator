import { shopSection, shopActions, popOutShopButton, currentLevelInput } from '../dom.js';

const POPOUT_WIDTH = 400;
const POPOUT_HEIGHT = 600;

function preparePopout(popout) {
  const base = popout.document.createElement('base');
  base.href = document.baseURI;

  const style = popout.document.createElement('style');
  style.textContent = [...document.styleSheets]
    .flatMap((sheet) => [...sheet.cssRules])
    .map((rule) => rule.cssText)
    .join('\n');

  popout.document.head.append(base, style);
  popout.document.title = document.title;
  popout.document.documentElement.lang = document.documentElement.lang;
  popout.document.documentElement.className = document.documentElement.className;
  popout.document.body.className = 'popout';
}

function createShopPlaceholder(popout) {
  const placeholder = document.createElement('section');
  placeholder.className = 'shop popout-placeholder';

  const message = document.createElement('p');
  message.textContent = 'The shop and Current Level are in the pop-out window.';

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'help-button';
  button.textContent = 'Bring it back';
  button.addEventListener('click', () => popout.close());

  placeholder.append(message, button);
  return placeholder;
}

async function popOutShop() {
  let popout;

  try {
    popout = await window.documentPictureInPicture.requestWindow({ width: POPOUT_WIDTH, height: POPOUT_HEIGHT });
  } catch (error) {
    console.warn('Could not pop out the shop:', error);
    return;
  }

  preparePopout(popout);

  const levelField = currentLevelInput.closest('.field');
  const shopPlaceholder = createShopPlaceholder(popout);
  const levelPlaceholder = document.createElement('div');

  shopSection.replaceWith(shopPlaceholder);
  levelField.replaceWith(levelPlaceholder);
  shopActions.prepend(levelField);
  popout.document.body.append(shopSection);

  popout.addEventListener('pagehide', () => {
    levelPlaceholder.replaceWith(levelField);
    shopPlaceholder.replaceWith(shopSection);
  }, { once: true });
}

// The button stays hidden in browsers without Document Picture-in-Picture.
export function initShopPopout() {
  if (!('documentPictureInPicture' in window)) {
    return;
  }

  popOutShopButton.hidden = false;
  popOutShopButton.addEventListener('click', popOutShop);
}
