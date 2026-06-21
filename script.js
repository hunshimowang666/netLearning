const gpuModel = document.querySelector("#gpuModel");
const gpuCount = document.querySelector("#gpuCount");
const hours = document.querySelector("#hours");
const tokenPlan = document.querySelector("#tokenPlan");
const totalPrice = document.querySelector("#totalPrice");
const quoteDetail = document.querySelector("#quoteDetail");
const tokenOptions = document.querySelectorAll(".token-option");
const gpuButtons = document.querySelectorAll(".select-gpu");
const leadButton = document.querySelector("#submitLead");
const leadMessage = document.querySelector("#leadMessage");

const gpuNames = {
  "6.8": "RTX 4090",
  "24": "A100 80G",
  "42": "H100 80G",
};

const tokenNames = {
  "39": "Starter",
  "168": "Builder",
  "598": "Scale",
  "2680": "Enterprise",
};

function formatCurrency(value) {
  return new Intl.NumberFormat("zh-CN", {
    style: "currency",
    currency: "CNY",
    maximumFractionDigits: 0,
  }).format(value);
}

function updateQuote() {
  const gpuPrice = Number(gpuModel.value);
  const count = Math.max(1, Number(gpuCount.value || 1));
  const rentalHours = Math.max(1, Number(hours.value || 1));
  const tokenPrice = Number(tokenPlan.value);
  const computeCost = gpuPrice * count * rentalHours;
  const total = computeCost + tokenPrice;

  totalPrice.textContent = formatCurrency(total);
  quoteDetail.textContent = `${count} 张 ${gpuNames[gpuModel.value]} × ${rentalHours} 小时，加 ${tokenNames[tokenPlan.value]} Token 套餐。`;

  tokenOptions.forEach((option) => {
    option.classList.toggle("selected", option.dataset.price === tokenPlan.value);
  });
}

gpuButtons.forEach((button) => {
  button.addEventListener("click", () => {
    gpuModel.value = button.dataset.price;
    document.querySelector("#calculator").scrollIntoView({ behavior: "smooth" });
    updateQuote();
  });
});

tokenOptions.forEach((option) => {
  option.addEventListener("click", () => {
    tokenPlan.value = option.dataset.price;
    updateQuote();
  });
});

[gpuModel, gpuCount, hours, tokenPlan].forEach((field) => {
  field.addEventListener("input", updateQuote);
});

leadButton.addEventListener("click", () => {
  leadMessage.textContent = "已记录当前需求。实际接入时可在这里连接表单、微信或客服系统。";
});

updateQuote();
