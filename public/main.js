// console.log("Add your visualizations here!");

const housingSpec = {
    "$schema": "https://vega.github.io/schema/vega-lite/v5.json",
    "width": "container",
    "height": 350,
    "data": {
        "url": "2015-2025_housing_prices.csv",
        "format": {"type": "csv"}
    },
    "transform": [
        {
            "calculate": "toDate(datum.date)",
            "as": "parsedDate"
        },
        {
            "calculate": "toNumber(datum.housing_price) / 1000000",
            "as": "priceMillions"
        },
        {
            "filter": "year(datum.parsedDate) >= startYear && year(datum.parsedDate) <= endYear"
        },
        {
            "filter": "indexof(selectedCities, datum.city) >= 0"
        }
    ],

    "mark": {
        "type": "line",
        "point": true
    },

    "params": [
        {
            "name": "hover", 
            "select": {
                "type": "point", 
                "fields": ["city"],
                "on": "mouseover",
                "clear": "mouseout",
                "toggle": false
            }}
    ],

    "encoding": {
        "x": {
            "field": "parsedDate",
            "type": "temporal",
            "title": "Date",
            "scale":{
                "domain": [{"expr": "datetime(startYear, 0, 1)"}, {"expr": "datetime(endYear, 11, 31)"}]
            },
            "axis": {"format": "%Y", "tickCount": {"interval": "year", "step": 1}}
        },
        "y": {
            "field": "priceMillions",
            "type": "quantitative",
            "title": "Housing Price (Millions of $)",
            "scale": {"type": "log", "domain": [0.15, 1.6]},
            "axis": {
                "format": ".2f",
                "values": [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.5]
            }
        },
        "color": {
            "field": "city",
            "type": "nominal",
            "title": "City",
            "scale":{
                "domain": ["Bellevue", "Everett", "Kent", "Seattle", "Spokane", "Spokane Valley", "Tacoma", "Vancouver"],
                "range":["#E0457B", "#1B4079", "#39FF14","#0b8bcbc5", "#160402ff","#c21212ff","#2a11d0ff","#e90a97ff"]
            },
            "legend": {
                "orient": "bottom",
                "direction": "horizontal",
            }
        },
        "opacity": {
            "condition": {
                "param": "hover",
                "value": 1
            },
            "value": 0.2
        },
        "tooltip": [
            {
                "field": "city",
                "type": "nominal",
                "title": "City"
            },
            {
                "field": "parsedDate",
                "type": "temporal",
                "title": "Date",
                "format": "%Y-%m"
            },
            {
                "field": "priceMillions",
                "type": "quantitative",
                "title": "Housing Price (Millions of $)",
                "format": "$.2f"
            }
        ]
    }
};

const mortgageSpec = {
    "$schema": "https://vega.github.io/schema/vega-lite/v5.json",
    "width": "container",
    "height": 300,
    "data": {
        "url": "monthly_mortgage_rate.csv",
        "format": {"type": "csv"}
    },

    "transform": [
        {
            "calculate": "toDate(datum.Date + '-01')",
            "as": "parsedDate"
        },
        {
            "fold": [
                "US_30_yr_FRM",
                "US_15_yr_FRM"
            ],
            "as": ["rateType", "rate"]
        },
        {
            "filter": "year(datum.parsedDate) >= startYear && year(datum.parsedDate) <= endYear"
        },
        {
            "filter": "indexof(selectedRateTypes, datum.rateType) >= 0"
        }
    ],

    "mark": {
        "type": "line",
        "point": true
    },

    "params": [
        {
            "name": "hover", 
            "select": {
                "type": "point", 
                "fields": ["rateType"],
                "on": "mouseover",
                "clear": "mouseout",
                "toggle": false
            }}
    ],

    "encoding": {
        "x": {
            "field": "parsedDate",
            "type": "temporal",
            "title": "Date",
            "scale":{
                "domain": [{"expr": "datetime(startYear, 0, 1)"}, {"expr": "datetime(endYear, 11, 31)"}]
            },
            "axis": {"format": "%Y", "tickCount": {"interval": "year", "step": 1}}
        },
        "y": {
            "field": "rate",
            "type": "quantitative",
            "title": "Mortgage Rate (%)",
            "axis": {"format": ".2f"}
        },
        "color": {
            "field": "rateType",
            "type": "nominal",
            "title": "Mortgage Type",
            "scale":{
                "domain": ["US_30_yr_FRM", "US_15_yr_FRM"],
                "range":["#19c63bff", "#ae0eacff"]
            },
            "legend": {
                "orient": "bottom",
                "direction": "horizontal"
            }
        },
        "opacity": {
            "condition": {
                "param": "hover",
                "value": 1
            },
            "value": 0.2
        },
        "tooltip": [
            {
                "field": "parsedDate",
                "type": "temporal",
                "title": "Date",
                "format": "%Y-%m"
            },
            {
                "field": "rateType",
                "type": "nominal",
                "title": "Mortgage Type"
            },
            {
                "field": "rate",
                "type": "quantitative",
                "title": "Mortgage Rate",
                "format": ".2f"
            }
        ]
    }
};

async function init() {
    const params = [
        {"name": "startYear", "value": 2015},
        {"name": "endYear", "value": 2025},
        {"name": "selectedCities", "value": ["Bellevue", "Everett", "Kent", "Seattle", "Spokane", "Spokane Valley", "Tacoma", "Vancouver"]},
        {"name": "selectedRateTypes", "value": ["US_30_yr_FRM", "US_15_yr_FRM"]}
    ];

    housingSpec.params = [...params.map(p => ({...p})), ...housingSpec.params || []];
    mortgageSpec.params = [...params.map(p => ({...p})), ...mortgageSpec.params || []];

    const [housingResult, mortgageResult] = await Promise.all([
        vegaEmbed("#housing-chart", housingSpec, {actions: false}),
        vegaEmbed("#mortgage-chart", mortgageSpec, {actions: false})
    ]);

    const housingView = housingResult.view;
    const mortgageView = mortgageResult.view;
    
    function updateYearRange() {
        let start = Number(document.getElementById("start-year").value);
        let end = Number(document.getElementById("end-year").value);
        if (start > end) {
            [start, end] = [end, start];
        }
        document.getElementById("start-year-value").textContent = start;
        document.getElementById("end-year-value").textContent = end;

        [housingView, mortgageView].forEach(view => {
            view.signal("startYear", start);
            view.signal("endYear", end);
            view.runAsync();
        });
    }

    async function loadCities() {
        const response = await fetch("2015-2025_housing_prices.csv");
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const csvText = await response.text();
        const lines = csvText.trim().split(/\r?\n/);
        const cities = [...new Set(lines.slice(1).map(line => line.split(",")[0].trim()))].filter(Boolean).sort();
        const container = document.getElementById("city-filters");
        container.innerHTML = "";
        cities.forEach(city => {
            const label = document.createElement("label");
            label.style.display = "block";
            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.className = "city-checkbox";
            checkbox.value = city;
            checkbox.checked = true;
            checkbox.addEventListener("change", updateSelectedCities);
            label.appendChild(checkbox);
            label.appendChild(document.createTextNode(" " + city));
            container.appendChild(label);
        });
        updateSelectedCities();
    }

    function updateSelectedCities() {
        const selectedCities = [...document.querySelectorAll(".city-checkbox:checked")].map(input => input.value);
        housingView.signal("selectedCities", selectedCities);
        housingView.runAsync();
    }

    function updateSelectedRateTypes() {
        const selectedRateTypes = [];
        if (document.getElementById("rate-30").checked) {
            selectedRateTypes.push("US_30_yr_FRM");
        }
        if (document.getElementById("rate-15").checked) {
            selectedRateTypes.push("US_15_yr_FRM");
        }
        mortgageView.signal("selectedRateTypes", selectedRateTypes);
        mortgageView.runAsync();
    }

    document.getElementById("start-year").addEventListener("input", updateYearRange);
    document.getElementById("end-year").addEventListener("input", updateYearRange);
    document.getElementById("rate-30").addEventListener("change", updateSelectedRateTypes);
    document.getElementById("rate-15").addEventListener("change", updateSelectedRateTypes);

    await loadCities();
    updateYearRange();
    updateSelectedRateTypes();
}
init().catch(console.error);
