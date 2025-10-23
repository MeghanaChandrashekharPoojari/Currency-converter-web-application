// Real-Time Currency Converter

const fromSelect = document.getElementById('from');
const toSelect = document.getElementById('to');
const amountInput = document.getElementById('amount');
const convertForm = document.getElementById('convertForm');
const output = document.getElementById('output');
const rateInfo = document.getElementById('rateInfo');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistory');
const swapBtn = document.getElementById('swapBtn');

const API_URL = 'https://api.exchangerate-api.com/v4/latest/';

//  Load currency list
async function loadSymbols() {
  try {
    const res = await fetch(`${API_URL}USD`);
    const data = await res.json();
    const currencies = Object.keys(data.rates);

    fromSelect.innerHTML = '';
    toSelect.innerHTML = '';

    currencies.sort().forEach(code => {
      const opt1 = new Option(code, code);
      const opt2 = new Option(code, code);
      fromSelect.append(opt1);
      toSelect.append(opt2);
    });

    fromSelect.value = 'USD';
    toSelect.value = 'INR';
  } catch (error) {
    alert('Failed to load currency list.');
    console.error(error);
  }
}

//  Convert currency
async function convertCurrency(from, to, amount) {
  const res = await fetch(`${API_URL}${from}`);
  const data = await res.json();
  const rate = data.rates[to];
  const result = amount * rate;
  return { result, rate };
}

//  Save history
function saveHistory(item) {
  const stored = JSON.parse(localStorage.getItem('history') || '[]');
  stored.unshift(item);
  if (stored.length > 10) stored.pop();
  localStorage.setItem('history', JSON.stringify(stored));
  showHistory();
}

//  Show history
function showHistory() {
  const stored = JSON.parse(localStorage.getItem('history') || '[]');
  historyList.innerHTML = '';
  if (stored.length === 0) {
    historyList.innerHTML = '<li>No history yet</li>';
    return;
  }
  stored.forEach(h => {
    const li = document.createElement('li');
    li.innerHTML = `${h.amount} ${h.from} → ${h.result.toFixed(3)} ${h.to}`;
    historyList.appendChild(li);
  });
}

//  Handle form submit
convertForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const from = fromSelect.value;
  const to = toSelect.value;
  const amount = parseFloat(amountInput.value);

  if (!amount || amount <= 0) {
    output.textContent = 'Enter a valid amount!';
    return;
  }

  output.textContent = 'Converting...';

  try {
    const data = await convertCurrency(from, to, amount);
    const result = data.result.toFixed(3);
    const rate = data.rate.toFixed(4);

    output.textContent = `${result} ${to}`;
    rateInfo.textContent = `1 ${from} = ${rate} ${to}`;

    saveHistory({ from, to, amount, result: data.result });
  } catch (error) {
    output.textContent = 'Error fetching data';
    console.error(error);
  }
});

//  Swap currencies
swapBtn.addEventListener('click', () => {
  const temp = fromSelect.value;
  fromSelect.value = toSelect.value;
  toSelect.value = temp;
});

//  Clear history
clearHistoryBtn.addEventListener('click', () => {
  localStorage.removeItem('history');
  showHistory();
});

// Initialize
loadSymbols();
showHistory();