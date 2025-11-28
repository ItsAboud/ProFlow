// ===== Unit Converter Logic =====

const converterValue = document.getElementById('converterValue');
const converterFrom = document.getElementById('converterFrom');
const converterTo = document.getElementById('converterTo');
const converterResult = document.getElementById('converterResult');
const categoryTabs = document.querySelectorAll('.category-tab');

// Unit definitions
const units = {
    length: {
        meter: { name: 'متر', factor: 1 },
        kilometer: { name: 'كيلومتر', factor: 1000 },
        centimeter: { name: 'سنتيمتر', factor: 0.01 },
        millimeter: { name: 'مليمتر', factor: 0.001 },
        inch: { name: 'بوصة', factor: 0.0254 },
        foot: { name: 'قدم', factor: 0.3048 },
        yard: { name: 'ياردة', factor: 0.9144 },
        mile: { name: 'ميل', factor: 1609.34 }
    },
    weight: {
        gram: { name: 'جرام', factor: 1 },
        kilogram: { name: 'كيلوجرام', factor: 1000 },
        milligram: { name: 'مليجرام', factor: 0.001 },
        ton: { name: 'طن', factor: 1000000 },
        ounce: { name: 'أونصة', factor: 28.3495 },
        pound: { name: 'رطل', factor: 453.592 },
        stone: { name: 'ستون', factor: 6350.29 }
    },
    temperature: {
        celsius: { name: 'مئوية', factor: 1, offset: 0 },
        fahrenheit: { name: 'فهرنهايت', factor: 5/9, offset: -32 },
        kelvin: { name: 'كلفن', factor: 1, offset: -273.15 }
    },
    time: {
        second: { name: 'ثانية', factor: 1 },
        minute: { name: 'دقيقة', factor: 60 },
        hour: { name: 'ساعة', factor: 3600 },
        day: { name: 'يوم', factor: 86400 },
        week: { name: 'أسبوع', factor: 604800 },
        month: { name: 'شهر', factor: 2592000 },
        year: { name: 'سنة', factor: 31536000 }
    }
};

let currentCategory = 'length';

// Load category
function loadCategory(category) {
    currentCategory = category;
    
    // Update tabs
    categoryTabs.forEach(tab => {
        tab.classList.remove('active');
        if (tab.getAttribute('data-category') === category) {
            tab.classList.add('active');
        }
    });
    
    // Populate select options
    const categoryUnits = units[category];
    const unitKeys = Object.keys(categoryUnits);
    
    converterFrom.innerHTML = unitKeys.map(key => 
        `<option value="${key}">${categoryUnits[key].name}</option>`
    ).join('');
    
    converterTo.innerHTML = unitKeys.map(key => 
        `<option value="${key}">${categoryUnits[key].name}</option>`
    ).join('');
    
    // Reset values
    converterValue.value = '';
    converterResult.value = '';
}

// Convert units
function convert() {
    const value = parseFloat(converterValue.value);
    
    if (isNaN(value)) {
        converterResult.value = '';
        return;
    }
    
    const fromUnit = units[currentCategory][converterFrom.value];
    const toUnit = units[currentCategory][converterTo.value];
    
    if (!fromUnit || !toUnit) return;
    
    let result;
    
    // Special handling for temperature
    if (currentCategory === 'temperature') {
        // Convert to base unit (Celsius)
        let baseValue = (value + fromUnit.offset) / fromUnit.factor;
        
        // Convert from base unit to target unit
        result = baseValue * toUnit.factor - toUnit.offset;
    } else {
        // Convert to base unit (meter, gram, second)
        const baseValue = value * fromUnit.factor;
        
        // Convert from base unit to target unit
        result = baseValue / toUnit.factor;
    }
    
    // Round to reasonable precision
    if (Math.abs(result) < 0.000001) {
        converterResult.value = result.toExponential(6);
    } else if (Math.abs(result) < 1) {
        converterResult.value = result.toFixed(6);
    } else if (Math.abs(result) < 1000) {
        converterResult.value = result.toFixed(2);
    } else {
        converterResult.value = result.toFixed(2);
    }
}

// Event Listeners
categoryTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const category = tab.getAttribute('data-category');
        loadCategory(category);
    });
});

converterValue.addEventListener('input', convert);
converterFrom.addEventListener('change', convert);
converterTo.addEventListener('change', convert);

// Initialize
if (document.getElementById('converter')) {
    loadCategory('length');
}

