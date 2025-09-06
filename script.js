// Your daily foods with default nutritional info per 100g
// You can edit these values by clicking the edit button on each food
const DEFAULT_FOODS = [
    {
        name: "Chicken",
        caloriesPer100g: 165,
        proteinPer100g: 31,
        carbsPer100g: 0,
        fatPer100g: 3.6
    },
    {
        name: "Broccoli",
        caloriesPer100g: 34,
        proteinPer100g: 2.8,
        carbsPer100g: 7,
        fatPer100g: 0.4
    },
    {
        name: "Brown Rice",
        caloriesPer100g: 111,
        proteinPer100g: 2.6,
        carbsPer100g: 23,
        fatPer100g: 0.9
    },
    {
        name: "Bread",
        caloriesPer100g: 265,
        proteinPer100g: 9,
        carbsPer100g: 49,
        fatPer100g: 3.2
    },
    {
        name: "Peanut Butter",
        caloriesPer100g: 588,
        proteinPer100g: 25,
        carbsPer100g: 20,
        fatPer100g: 50
    },
    {
        name: "Chia Seeds",
        caloriesPer100g: 486,
        proteinPer100g: 17,
        carbsPer100g: 42,
        fatPer100g: 31
    },
    {
        name: "Banana",
        caloriesPer100g: 89,
        proteinPer100g: 1.1,
        carbsPer100g: 23,
        fatPer100g: 0.3
    },
    {
        name: "Naartjie",
        caloriesPer100g: 47,
        proteinPer100g: 0.9,
        carbsPer100g: 12,
        fatPer100g: 0.1
    }
];

class NutritionCalculator {
    constructor() {
        this.weights = {};
        this.foods = [];
        this.init();
    }

    init() {
        this.loadFoodData();
        this.renderFoods();
        this.loadSavedData();
        this.setupEventListeners();
        this.updateTotals();
    }

    loadFoodData() {
        const saved = localStorage.getItem('customFoodData');
        if (saved) {
            this.foods = JSON.parse(saved);
        } else {
            this.foods = [...DEFAULT_FOODS];
            this.saveFoodData();
        }
    }

    saveFoodData() {
        localStorage.setItem('customFoodData', JSON.stringify(this.foods));
    }

    renderFoods() {
        const container = document.getElementById('foods-container');
        container.innerHTML = '';

        this.foods.forEach((food, index) => {
            const foodCard = this.createFoodCard(food, index);
            container.appendChild(foodCard);
        });
    }

    createFoodCard(food, index) {
        const card = document.createElement('div');
        card.className = 'food-card';

        card.innerHTML = `
            <div class="food-header">
                <span class="food-name">${food.name}</span>
                <div class="food-actions">
                    <span class="food-calories">${food.caloriesPer100g} cal/100g</span>
                    <button class="edit-btn" data-food-index="${index}">✏️</button>
                </div>
            </div>
            <div class="weight-input-container">
                <input 
                    type="number" 
                    class="weight-input" 
                    placeholder="Weight in grams"
                    data-food-index="${index}"
                    inputmode="decimal"
                    step="0.1"
                >
            </div>
            <div class="macros-grid">
                <div class="macro-item">
                    <div class="macro-label">Protein</div>
                    <div class="macro-value" id="protein-${index}">0g</div>
                </div>
                <div class="macro-item">
                    <div class="macro-label">Carbs</div>
                    <div class="macro-value" id="carbs-${index}">0g</div>
                </div>
                <div class="macro-item">
                    <div class="macro-label">Fat</div>
                    <div class="macro-value" id="fat-${index}">0g</div>
                </div>
            </div>
        `;

        return card;
    }

    setupEventListeners() {
        // Weight input listeners
        document.addEventListener('input', (e) => {
            if (e.target.classList.contains('weight-input')) {
                const foodIndex = parseInt(e.target.dataset.foodIndex);
                const weight = parseFloat(e.target.value) || 0;
                this.weights[foodIndex] = weight;
                this.updateFoodMacros(foodIndex, weight);
                this.updateTotals();
                this.saveData();
            }
        });

        // Edit button listeners
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('edit-btn')) {
                const foodIndex = parseInt(e.target.dataset.foodIndex);
                this.showEditModal(foodIndex);
            }
        });

        // Reset button
        document.getElementById('reset-btn').addEventListener('click', () => {
            this.resetDay();
        });
    }

    updateFoodMacros(foodIndex, weight) {
        const food = this.foods[foodIndex];
        const multiplier = weight / 100;

        const protein = (food.proteinPer100g * multiplier).toFixed(1);
        const carbs = (food.carbsPer100g * multiplier).toFixed(1);
        const fat = (food.fatPer100g * multiplier).toFixed(1);

        document.getElementById(`protein-${foodIndex}`).textContent = `${protein}g`;
        document.getElementById(`carbs-${foodIndex}`).textContent = `${carbs}g`;
        document.getElementById(`fat-${foodIndex}`).textContent = `${fat}g`;
    }

    updateTotals() {
        let totalCalories = 0;
        let totalProtein = 0;
        let totalCarbs = 0;
        let totalFat = 0;

        Object.entries(this.weights).forEach(([foodIndex, weight]) => {
            const food = this.foods[parseInt(foodIndex)];
            const multiplier = weight / 100;

            totalCalories += food.caloriesPer100g * multiplier;
            totalProtein += food.proteinPer100g * multiplier;
            totalCarbs += food.carbsPer100g * multiplier;
            totalFat += food.fatPer100g * multiplier;
        });

        document.getElementById('total-calories').textContent = Math.round(totalCalories);
        document.getElementById('total-protein').textContent = `${totalProtein.toFixed(1)}g`;
        document.getElementById('total-carbs').textContent = `${totalCarbs.toFixed(1)}g`;
        document.getElementById('total-fat').textContent = `${totalFat.toFixed(1)}g`;
    }

    resetDay() {
        if (confirm('Reset all weights for today?')) {
            this.weights = {};

            // Clear all inputs
            document.querySelectorAll('.weight-input').forEach(input => {
                input.value = '';
            });

            // Reset all macro displays
            this.foods.forEach((_, index) => {
                document.getElementById(`protein-${index}`).textContent = '0g';
                document.getElementById(`carbs-${index}`).textContent = '0g';
                document.getElementById(`fat-${index}`).textContent = '0g';
            });

            this.updateTotals();
            this.saveData();
        }
    }

    saveData() {
        const today = new Date().toDateString();
        const data = {
            date: today,
            weights: this.weights
        };
        localStorage.setItem('nutritionData', JSON.stringify(data));
    }

    loadSavedData() {
        const saved = localStorage.getItem('nutritionData');
        if (saved) {
            const data = JSON.parse(saved);
            const today = new Date().toDateString();

            if (data.date === today) {
                this.weights = data.weights || {};

                // Restore input values and macros
                Object.entries(this.weights).forEach(([foodIndex, weight]) => {
                    const input = document.querySelector(`[data-food-index="${foodIndex}"]`);
                    if (input) {
                        input.value = weight;
                        this.updateFoodMacros(parseInt(foodIndex), weight);
                    }
                });
            }
        }
    }

    showEditModal(foodIndex) {
        const food = this.foods[foodIndex];

        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal">
                <div class="modal-header">
                    <h3>Edit ${food.name}</h3>
                    <button class="close-btn">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="input-group">
                        <label>Calories per 100g</label>
                        <input type="number" id="edit-calories" value="${food.caloriesPer100g}" step="0.1">
                    </div>
                    <div class="input-group">
                        <label>Protein per 100g (g)</label>
                        <input type="number" id="edit-protein" value="${food.proteinPer100g}" step="0.1">
                    </div>
                    <div class="input-group">
                        <label>Carbs per 100g (g)</label>
                        <input type="number" id="edit-carbs" value="${food.carbsPer100g}" step="0.1">
                    </div>
                    <div class="input-group">
                        <label>Fat per 100g (g)</label>
                        <input type="number" id="edit-fat" value="${food.fatPer100g}" step="0.1">
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="cancel-btn">Cancel</button>
                    <button class="save-btn">Save</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Modal event listeners
        modal.querySelector('.close-btn').addEventListener('click', () => {
            document.body.removeChild(modal);
        });

        modal.querySelector('.cancel-btn').addEventListener('click', () => {
            document.body.removeChild(modal);
        });

        modal.querySelector('.save-btn').addEventListener('click', () => {
            const calories = parseFloat(document.getElementById('edit-calories').value);
            const protein = parseFloat(document.getElementById('edit-protein').value);
            const carbs = parseFloat(document.getElementById('edit-carbs').value);
            const fat = parseFloat(document.getElementById('edit-fat').value);

            if (calories >= 0 && protein >= 0 && carbs >= 0 && fat >= 0) {
                this.foods[foodIndex] = {
                    ...food,
                    caloriesPer100g: calories,
                    proteinPer100g: protein,
                    carbsPer100g: carbs,
                    fatPer100g: fat
                };

                this.saveFoodData();
                this.renderFoods();
                this.loadSavedData();
                this.updateTotals();
                document.body.removeChild(modal);
            } else {
                alert('Please enter valid positive numbers');
            }
        });

        // Close on overlay click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new NutritionCalculator();
});