// UI Manager for HabitFlow AI
const UI = {
    // Elements
    elements: {
        streakDays: document.getElementById('streak-days'),
        totalHabits: document.getElementById('total-habits'),
        moodSelector: document.getElementById('mood-selector'),
        moodNote: document.getElementById('mood-note'),
        habitsContainer: document.getElementById('habits-container'),
        insightsContainer: document.getElementById('insights-container'),
        achievementsGrid: document.getElementById('achievements-grid'),
        progressCanvas: document.getElementById('progress-canvas'),
        addHabitBtn: document.getElementById('add-habit-btn'),
        refreshInsights: document.getElementById('refresh-insights'),
        habitModal: document.getElementById('habit-modal'),
        closeModal: document.getElementById('close-modal'),
        cancelModal: document.getElementById('cancel-modal'),
        habitForm: document.getElementById('habit-form'),
        habitName: document.getElementById('habit-name'),
        habitEmoji: document.getElementById('habit-emoji'),
        habitGoal: document.getElementById('habit-goal'),
        habitCategory: document.getElementById('habit-category')
    },

    // Initialize UI
    init() {
        this.bindEvents();
        this.render();
    },

    // Bind event listeners
    bindEvents() {
        // Mood selector
        const moodBtns = this.elements.moodSelector.querySelectorAll('.mood-btn');
        moodBtns.forEach(btn => {
            btn.addEventListener('click', () => this.handleMoodClick(btn));
        });

        // Add habit button
        this.elements.addHabitBtn.addEventListener('click', () => this.openModal());

        // Modal controls
        this.elements.closeModal.addEventListener('click', () => this.closeModal());
        this.elements.cancelModal.addEventListener('click', () => this.closeModal());

        // Habit form
        this.elements.habitForm.addEventListener('submit', (e) => this.handleHabitSubmit(e));

        // Close modal on outside click
        this.elements.habitModal.addEventListener('click', (e) => {
            if (e.target === this.elements.habitModal) {
                this.closeModal();
            }
        });

        // Refresh insights
        this.elements.refreshInsights.addEventListener('click', () => {
            App.refreshInsights();
        });
    },

    // Render the entire UI
    render() {
        this.updateStats();
        this.renderHabits();
        this.renderMood();
        this.renderInsights();
        this.renderAchievements();
        this.renderProgressChart();
    },

    // Update stats
    updateStats() {
        const habits = Storage.getHabits();
        const streak = Storage.getStreak();

        this.elements.streakDays.textContent = streak;
        this.elements.totalHabits.textContent = habits.length;
    },

    // Handle mood click
    handleMoodClick(btn) {
        const moodBtns = this.elements.moodSelector.querySelectorAll('.mood-btn');
        moodBtns.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');

        const mood = parseInt(btn.dataset.mood);
        const note = this.elements.moodNote.value.trim();

        // Save mood entry
        Storage.addEntry({
            type: 'mood',
            mood: mood,
            note: note,
            timestamp: new Date().toISOString()
        });

        // Clear note after saving
        this.elements.moodNote.value = '';

        // Show feedback
        this.showNotification('Mood saved! 😊');

        // Update insights
        App.refreshInsights();
    },

    // Render mood selector
    renderMood() {
        const today = new Date().toISOString().split('T')[0];
        const todayEntries = Storage.getEntriesByDate(new Date());
        const moodEntry = todayEntries.find(e => e.type === 'mood');

        if (moodEntry) {
            const moodBtns = this.elements.moodSelector.querySelectorAll('.mood-btn');
            moodBtns.forEach(btn => {
                if (parseInt(btn.dataset.mood) === moodEntry.mood) {
                    btn.classList.add('selected');
                } else {
                    btn.classList.remove('selected');
                }
            });

            if (moodEntry.note) {
                this.elements.moodNote.value = moodEntry.note;
            }
        }
    },

    // Render habits list
    renderHabits() {
        const habits = Storage.getHabits();
        const today = new Date().toISOString().split('T')[0];
        const todayEntries = Storage.getEntriesByDate(new Date());
        const completedHabits = todayEntries
            .filter(e => e.type === 'habit' && e.completed)
            .map(e => e.habitId);

        if (habits.length === 0) {
            this.elements.habitsContainer.innerHTML = `
                <div class="empty-state">
                    <p>No habits yet. Add your first habit to start! 🚀</p>
                </div>
            `;
            return;
        }

        this.elements.habitsContainer.innerHTML = habits.map(habit => {
            const isCompleted = completedHabits.includes(habit.id);
            return `
                <div class="habit-card ${isCompleted ? 'completed' : ''}" data-habit-id="${habit.id}">
                    <div class="habit-header">
                        <span class="habit-emoji">${habit.emoji}</span>
                        <div class="habit-info">
                            <h3>${habit.name}</h3>
                            <span class="habit-category">${this.getCategoryEmoji(habit.category)} ${habit.category}</span>
                        </div>
                        <button class="btn btn-icon btn-delete" onclick="UI.deleteHabit('${habit.id}')">×</button>
                    </div>
                    ${habit.goal ? `<p class="habit-goal">🎯 ${habit.goal}</p>` : ''}
                    <div class="habit-actions">
                        <button class="btn ${isCompleted ? 'btn-secondary' : 'btn-success'}"
                                onclick="UI.toggleHabit('${habit.id}')">
                            ${isCompleted ? '✓ Done' : 'Mark Complete'}
                        </button>
                    </div>
                </div>
            `;
        }).join('');

        // Check for achievements
        if (habits.length === 1 && !Storage.getAchievements().includes('first-habit')) {
            Storage.unlockAchievement('first-habit');
            this.showNotification('🌟 Achievement Unlocked: First Step!');
            this.renderAchievements();
        }
    },

    // Toggle habit completion
    toggleHabit(habitId) {
        const today = new Date().toISOString().split('T')[0];
        const todayEntries = Storage.getEntriesByDate(new Date());
        const existingEntry = todayEntries.find(e => e.type === 'habit' && e.habitId === habitId);

        if (existingEntry) {
            Storage.updateEntry(existingEntry.id, { completed: !existingEntry.completed });
        } else {
            Storage.addEntry({
                type: 'habit',
                habitId: habitId,
                completed: true,
                timestamp: new Date().toISOString()
            });
        }

        this.renderHabits();
        this.updateStats();
        App.refreshInsights();

        // Check for perfect day achievement
        this.checkPerfectDay();
    },

    // Delete habit
    deleteHabit(habitId) {
        if (confirm('Are you sure you want to delete this habit?')) {
            Storage.deleteHabit(habitId);
            this.renderHabits();
            this.updateStats();
            this.showNotification('Habit deleted');
        }
    },

    // Open modal
    openModal() {
        this.elements.habitModal.classList.add('active');
        this.elements.habitName.focus();
    },

    // Close modal
    closeModal() {
        this.elements.habitModal.classList.remove('active');
        this.elements.habitForm.reset();
    },

    // Handle habit form submit
    handleHabitSubmit(e) {
        e.preventDefault();

        const habit = {
            name: this.elements.habitName.value.trim(),
            emoji: this.elements.habitEmoji.value.trim() || '✨',
            goal: this.elements.habitGoal.value.trim(),
            category: this.elements.habitCategory.value
        };

        Storage.addHabit(habit);
        this.closeModal();
        this.renderHabits();
        this.updateStats();
        this.showNotification('Habit added! 🎉');
    },

    // Render insights
    renderInsights() {
        const analytics = Storage.getAnalytics();
        this.renderAnalytics(analytics);
    },

    // Render analytics data
    renderAnalytics(analytics) {
        this.elements.insightsContainer.innerHTML = '<div class="loading-state"><div class="spinner"></div><p>Analyzing your habits...</p></div>';

        API.generateInsights(analytics).then(insights => {
            this.elements.insightsContainer.innerHTML = insights.map(insight => `
                <div class="insight-card">
                    <h3>${insight.title}</h3>
                    <p>${insight.content}</p>
                </div>
            `).join('');
        }).catch(error => {
            console.error('Failed to load insights:', error);
            this.elements.insightsContainer.innerHTML = `
                <div class="insight-card">
                    <h3>🤖 AI Insight</h3>
                    <p>Unable to load insights at the moment. Check your connection and try again.</p>
                </div>
            `;
        });
    },

    // Render achievements
    renderAchievements() {
        const achievements = Storage.getAchievements();
        const cards = this.elements.achievementsGrid.querySelectorAll('.achievement-card');

        cards.forEach(card => {
            const achievementId = card.dataset.achievement;
            if (achievements.includes(achievementId)) {
                card.classList.remove('locked');
                card.classList.add('unlocked');
            }
        });
    },

    // Check for perfect day achievement
    checkPerfectDay() {
        const habits = Storage.getHabits();
        const today = new Date().toISOString().split('T')[0];
        const todayEntries = Storage.getEntriesByDate(new Date());
        const completedHabits = todayEntries
            .filter(e => e.type === 'habit' && e.completed)
            .map(e => e.habitId);

        const uniqueCompleted = [...new Set(completedHabits)];

        if (habits.length > 0 && uniqueCompleted.length === habits.length) {
            if (!Storage.getAchievements().includes('perfect-day')) {
                Storage.unlockAchievement('perfect-day');
                this.showNotification('✨ Achievement Unlocked: Perfect Day!');
                this.renderAchievements();
            }
        }
    },

    // Render progress chart
    renderProgressChart() {
        const canvas = this.elements.progressCanvas;
        const ctx = canvas.getContext('2d');
        const analytics = Storage.getAnalytics();

        // Set canvas size
        canvas.width = canvas.offsetWidth * 2;
        canvas.height = canvas.offsetHeight * 2;
        ctx.scale(2, 2);

        const width = canvas.offsetWidth;
        const height = canvas.offsetHeight;
        const padding = 40;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;

        // Clear canvas
        ctx.clearRect(0, 0, width, height);

        const weeklyData = analytics.weeklyData;
        const maxHabits = Math.max(...weeklyData.map(d => d.total), 1);

        // Draw grid lines
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1;

        for (let i = 0; i <= 4; i++) {
            const y = padding + (chartHeight / 4) * i;
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(width - padding, y);
            ctx.stroke();

            // Y-axis labels
            ctx.fillStyle = '#94a3b8';
            ctx.font = '12px sans-serif';
            ctx.textAlign = 'right';
            ctx.fillText(Math.round(maxHabits * (4 - i) / 4), padding - 10, y + 4);
        }

        // Draw completed bars
        const barWidth = chartWidth / weeklyData.length * 0.6;
        const barGap = chartWidth / weeklyData.length * 0.4;

        weeklyData.forEach((day, i) => {
            const x = padding + (chartWidth / weeklyData.length) * i + barGap / 2;
            const barHeight = (day.completed / maxHabits) * chartHeight;
            const y = padding + chartHeight - barHeight;

            // Bar gradient
            const gradient = ctx.createLinearGradient(x, y, x, padding + chartHeight);
            gradient.addColorStop(0, '#6366f1');
            gradient.addColorStop(1, '#4f46e5');

            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.roundRect(x, y, barWidth, barHeight, 4);
            ctx.fill();

            // X-axis labels
            ctx.fillStyle = '#94a3b8';
            ctx.font = '11px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(day.date, x + barWidth / 2, height - padding + 20);

            // Mood emoji
            if (day.mood > 0) {
                const moodEmojis = ['😢', '😔', '😐', '🙂', '😄'];
                ctx.font = '14px sans-serif';
                ctx.fillText(moodEmojis[day.mood - 1], x + barWidth / 2, y - 10);
            }
        });
    },

    // Get category emoji
    getCategoryEmoji(category) {
        const emojis = {
            health: '🏃',
            mind: '🧠',
            work: '💼',
            creativity: '🎨',
            social: '👥',
            other: '✨'
        };
        return emojis[category] || '✨';
    },

    // Show notification
    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #6366f1, #4f46e5);
            color: white;
            padding: 15px 25px;
            border-radius: 12px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
            z-index: 10000;
            animation: slideIn 0.3s ease-out;
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
};

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }

    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }

    .btn-icon {
        padding: 5px 10px;
        font-size: 1.2rem;
        border-radius: 8px;
    }

    .btn-delete {
        background: var(--bg-tertiary);
        color: var(--text-secondary);
    }

    .btn-delete:hover {
        background: var(--danger-color);
        color: white;
    }
`;
document.head.appendChild(style);

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UI;
}
