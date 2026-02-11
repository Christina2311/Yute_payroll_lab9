// DOM Elements
const payrollForm = document.getElementById("payrollForm");
const payrollTbody = document.getElementById("payrollTbody");
const msg = document.getElementById("msg");

// Summary Display Elements
const sumEmployees = document.getElementById("sumEmployees");
const sumGross = document.getElementById("sumGross");
const sumDed = document.getElementById("sumDed");
const sumNet = document.getElementById("sumNet");

// Input Fields
const empName = document.getElementById("empName");
const hours = document.getElementById("hours");
const rate = document.getElementById("rate");
const tax = document.getElementById("tax");
const otherDed = document.getElementById("otherDed");

// Control Buttons
const clearAllBtn = document.getElementById("clearAllBtn");
const resetBtn = document.getElementById("resetBtn");
const exportBtn = document.getElementById("exporttoCSV");

// Data Store - Initialize from localStorage 
let payrollList = JSON.parse(localStorage.getItem("payrollData")) || [];

// Initial Load
updateUI();

// Form Submission
payrollForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const entry = {
        name: empName.value.trim(),
        hours: parseFloat(hours.value) || 0,
        rate: parseFloat(rate.value) || 0,
        taxPercent: parseFloat(tax.value) || 0,
        other: parseFloat(otherDed.value) || 0,
    };

    entry.gross = entry.hours * entry.rate;
    entry.taxAmount = entry.gross * (entry.taxPercent / 100);
    entry.totalDeductions = entry.taxAmount + entry.other;
    entry.net = entry.gross - entry.totalDeductions;

    payrollList.push(entry);
    saveAndRefresh();
    payrollForm.reset();
    showFeedback("Employee added successfully!", "Success");
});

// Function of the Data Storage
function saveAndRefresh() {
    localStorage.setItem("payrollData", JSON.stringify(payrollList));
    updateUI();
}

// Manual Reset Button
resetBtn.addEventListener("click", () => {
    payrollForm.reset();
    msg.textContent = "";
    msg.className = "msg";
    empName.focus();
});

// Update UI Function (RAW)
function updateUI() {
    payrollTbody.innerHTML = "";
    let totalGrossAccumulator = 0, totalDeductionsAccumulator = 0, totalNetAccumulator = 0;

    payrollList.forEach((item, index) => {
        totalGrossAccumulator += item.gross;
        totalDeductionsAccumulator += item.totalDeductions;
        totalNetAccumulator += item.net;

        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${index + 1}</td>
            <td><strong>${item.name}</strong></td>
            <td>${item.hours.toFixed(2)}</td>
            <td>₱${item.rate.toFixed(2)}</td>
            <td>₱${item.gross.toFixed(2)}</td>
            <td>₱${item.taxAmount.toFixed(2)} (${item.taxPercent.toFixed(2)}%)</td>
            <td>₱${item.other.toFixed(2)}</td>
            <td><strong style="color: var(--accent)">₱${item.net.toFixed(2)}</strong></td>
            <td class="action-cell">
                <div class="btn-group">
                    <button type="button" class="secondary" onclick="editItem(${index})">Edit</button>
                    <button type="button" class="secondary danger" onclick="deleteItem(${index})">Delete</button>
                </div>
            </td>
        `;
        payrollTbody.appendChild(row);
    });

    sumEmployees.textContent = payrollList.length;
    sumGross.textContent = `₱${totalGrossAccumulator.toFixed(2)}`;
    sumDed.textContent = `₱${totalDeductionsAccumulator.toFixed(2)}`;
    sumNet.textContent = `₱${totalNetAccumulator.toFixed(2)}`;
}

// Delete Button Function
window.deleteItem = (index) => {
    if(confirm("Delete this entry?")) {
        payrollList.splice(index, 1);
        saveAndRefresh();
    }
};


// Edit Button Function
window.editItem = (index) => {
    const item = payrollList[index];
    empName.value = item.name;
    hours.value = item.hours;
    rate.value = item.rate;
    tax.value = item.taxPercent;
    otherDed.value = item.other;
    
    payrollList.splice(index, 1);
    saveAndRefresh();
    empName.focus();
};

// Clear All Button Function
clearAllBtn.addEventListener("click", () => {
    if (payrollList.length > 0 && confirm("Clear all records?")) {
        payrollList = [];
        saveAndRefresh();
        showFeedback("All records cleared.", "Error");
    }
});


// Export to CSV Button Function
exportBtn.addEventListener('click', () => {
    if(payrollList.length === 0) return alert('No records to export!');
    
    let csv = 'Name,Hours,Rate,Gross,Tax,Other,Net\n';
    payrollList.forEach(r => {
        csv += `"${r.name}",${r.hours},${r.rate},${r.gross},${r.taxAmount},${r.other},${r.net}\n`;
    });

    const blob = new Blob([csv], {type: 'text/csv'});
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'payroll.csv';
    a.click();
});

function showFeedback(text, type) {
    msg.className = `msg ${type}`;
    msg.textContent = text;
    setTimeout(() => msg.textContent = "", 3000);
}