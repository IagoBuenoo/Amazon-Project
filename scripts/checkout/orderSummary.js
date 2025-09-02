import {calculateCartQuantity, cart, removeFromCart, updateQuantity, updateDeliveryOption} from '../../data/cart.js';
import {getProduct, products} from '../../data/products.js';
import {calculateDeliveryDate, deliveryOptions, getDeliveryOption} from '../../data/deliveryOptions.js'
import {formatCurrency} from '../utils/money.js';
import {renderPaymentSummary} from './paymentSummary.js';

calculateCartQuantity();

export function renderOrderSummary() {
  let cartSummaryHTML = '';

  cart.forEach((cartItem) => {
    const productId = cartItem.productId;
      
    const matchingProduct = getProduct(productId);

    const deliveryOptionId = cartItem.deliveryOptionId;

    const deliveryOption = getDeliveryOption(deliveryOptionId);

    const dateString = calculateDeliveryDate(deliveryOption);

      cartSummaryHTML += `
          <div class="cart-item-container js-cart-item-container-${matchingProduct.id}">
              <div class="delivery-date">
                Delivery date: ${dateString}
              </div>

              <div class="cart-item-details-grid">
                <img class="product-image"
                  src="${matchingProduct.image}">

                <div class="cart-item-details">
                  <div class="product-name">
                    ${matchingProduct.name}
                  </div>
                  <div class="product-price">
                    $${formatCurrency(matchingProduct.priceCents)}
                  </div>
                  <div class="product-quantity">
                    <span>
                      Quantity: <span class="quantity-label">${cartItem.quantity}</span>
                    </span>
                    <span class="update-quantity-link link-primary js-update-quantity" data-product-id="${matchingProduct.id}">
                      Update
                    </span>
                    <input class="quantity-input">
                    <span class="save-quantity-link link-primary js-save-quantity" data-product-id="${matchingProduct.id}">Save</span>
                    <span class="delete-quantity-link link-primary js-delete-link" data-product-id="${matchingProduct.id}">
                      Delete
                    </span>
                    <div class="quantity-error"></div>
                  </div>
                </div>

                <div class="delivery-options">
                  <div class="delivery-options-title">
                    Choose a delivery option:
                  </div>
                  ${deliveryOptionsHTML(matchingProduct, cartItem)}
                </div>
              </div>
          </div>
      `;
  });

  function deliveryOptionsHTML(matchingProduct, cartItem) {
    let html = ''

    deliveryOptions.forEach((deliveryOption) => {
      const dateString = calculateDeliveryDate(deliveryOption);

      const priceString = deliveryOption.priceCents === 0 
      ? 'FREE'
      : `$${formatCurrency(deliveryOption.priceCents)} -`;

      const isChecked = deliveryOption.id === cartItem.deliveryOptionId;

      html += `
        <div class="delivery-option js-delivery-option" data-product-id="${matchingProduct.id}" data-delivery-option-id="${deliveryOption.id}"">
          <input type="radio"
            ${isChecked ? 'checked' : ''}
            class="delivery-option-input"
            name="delivery-option-${matchingProduct.id}">
          <div>
            <div class="delivery-option-date">
              ${dateString}
            </div>
            <div class="delivery-option-price">
              ${priceString} Shipping
            </div>
          </div>
        </div> 
      `
    });

    return html;
  }

  document.querySelector('.js-order-summary').innerHTML = cartSummaryHTML;

  document.querySelectorAll('.js-delete-link').forEach((link) => {
    link.addEventListener('click', () => {
      const productId = link.dataset.productId
      removeFromCart(productId);

      const container = document.querySelector(`.js-cart-item-container-${productId}`);
      container.remove();
      
      renderPaymentSummary();
      calculateCartQuantity();
    });
  });

  document.querySelectorAll('.js-update-quantity').forEach((link) => {
    link.addEventListener('click', () => {
      const productId = link.dataset.productId;
      document.querySelector(`.js-cart-item-container-${productId}`).classList.add('is-editing-quantity')
    })
  })

  document.querySelectorAll('.js-save-quantity').forEach((link) => {
    link.addEventListener('click', () => {
      const productId = link.dataset.productId;
      let cartItem = document.querySelector(`.js-cart-item-container-${productId}`)

      cartItem.classList.remove('is-editing-quantity')

      let quantityLabel = cartItem.querySelector('.quantity-label');
      let quantityInput = cartItem.querySelector('.quantity-input');
      let newQuantity = Number(quantityInput.value);
      const quantityError = cartItem.querySelector('.quantity-error');

      if (newQuantity <= 0 || newQuantity > 10) {
        quantityError.classList.add('quantity-error-appear');
        quantityError.innerHTML = 'Enter a quantity from 1 to 10 items!';
        setTimeout(() => {
          quantityError.classList.remove('quantity-error-appear');
        }, 3000);
      } else {
        quantityLabel.innerHTML = newQuantity;
        updateQuantity(productId, newQuantity);
      
        calculateCartQuantity();
        renderPaymentSummary();
      }
    })
  })

  document.querySelectorAll('.js-delivery-option').forEach((element) => {
    element.addEventListener('click', () => {
      // const productId = element.dataset.productId;
      // const deliveryOptionId = element.dataset.deliveryOptionId;
      const {productId, deliveryOptionId} = element.dataset;
      updateDeliveryOption(productId, deliveryOptionId);
      
      renderOrderSummary();
      renderPaymentSummary();
    });
  });
}