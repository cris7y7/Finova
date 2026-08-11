/**
 * NOVYRA Fast Input Tactile Keypad
 * Allows 2-touch ultra fast expense logging with custom touch feedback.
 */

export class Keypad {
  constructor(inputElement, onConfirm) {
    this.inputElement = inputElement;
    this.onConfirm = onConfirm;
    this.value = "0";
  }

  renderInto(container) {
    container.innerHTML = `
      <div class="novyra-keypad">
        <div class="keypad-display" id="keypadDisplay">$0</div>
        <div class="keypad-grid">
          <button class="keypad-btn" data-key="1">1</button>
          <button class="keypad-btn" data-key="2">2</button>
          <button class="keypad-btn" data-key="3">3</button>
          <button class="keypad-btn" data-key="4">4</button>
          <button class="keypad-btn" data-key="5">5</button>
          <button class="keypad-btn" data-key="6">6</button>
          <button class="keypad-btn" data-key="7">7</button>
          <button class="keypad-btn" data-key="8">8</button>
          <button class="keypad-btn" data-key="9">9</button>
          <button class="keypad-btn" data-key=".">.</button>
          <button class="keypad-btn" data-key="0">0</button>
          <button class="keypad-btn btn-del" data-key="DEL">⌫</button>
        </div>
      </div>
    `;

    container.querySelectorAll(".keypad-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const key = e.target.getAttribute("data-key");
        this.pressKey(key);
      });
    });
  }

  pressKey(key) {
    if (key === "DEL") {
      if (this.value.length > 1) {
        this.value = this.value.slice(0, -1);
      } else {
        this.value = "0";
      }
    } else if (key === ".") {
      if (!this.value.includes(".")) {
        this.value += ".";
      }
    } else {
      if (this.value === "0") {
        this.value = key;
      } else {
        this.value += key;
      }
    }

    const display = document.getElementById("keypadDisplay");
    if (display) display.textContent = `$${this.value}`;
    if (this.inputElement) this.inputElement.value = this.value;
  }

  getValue() {
    return parseFloat(this.value) || 0;
  }
}
