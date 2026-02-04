// Main Application for HabitFlow AI
const App = {
    // Initialize app
    init() {
        console.log('HabitFlow AI initializing...');

        // Initialize UI
        UI.init();

        // Update streak
        this.updateStreak();

        // Check for achievements
        this.checkStreakAchievements();

        // Set up periodic updates
        setInterval(() => this.updateStreak(), 60000); // Every minute

        // Initial insights load
        setTimeout(() => {
            this.refreshInsights();
        }, 500);

        console.log('HabitFlow AI ready! 🚀');
    },

    // Update user streak
    updateStreak() {
        const entries = Storage.getEntries();
        const today = new Date();
        const todayStr = today.toISOString().split('T')[0];

        // Get last entry date
        const dates = [...new Set(
            entries
                .map(e => e.timestamp.split('T')[0])
                .sort((a, b) => new Date(b) - new Date(a))
        )];

        if (dates.length === 0) {
            return;
        }

        const lastDate = dates[0];

        // Check if streak is still active
        let streak = Storage.getStreak();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        const streakData = Storage.load(Storage.KEYS.STREAK);

        // Reset streak if more than 1 day passed since last entry
        if (lastDate !== todayStr && lastDate !== yesterdayStr) {
            if (streak > 0) {
                Storage.updateStreak(0);
                UI.updateStats();
            }
            return;
        }

        // Update streak if today has entries
        if (lastDate === todayStr) {
            const todayEntries = Storage.getEntriesByDate(today);
            const hasHabitEntries = todayEntries.some(e => e.type === 'habit');

            if (hasHabitEntries) {
                // If last entry was yesterday, increment streak
                if (dates[1] === yesterdayStr || dates.length === 1) {
                    const newStreak = (streakData?.lastUpdate?.split('T')[0] !== todayStr) ? streak + 1 : streak;
                    Storage.updateStreak(newStreak);
                    UI.updateStats();
                    this.checkStreakAchievements();
                }
            }
        }
    },

    // Check streak achievements
    checkStreakAchievements() {
        const streak = Storage.getStreak();
        const achievements = Storage.getAchievements();

        if (streak >= 7 && !achievements.includes('week-streak')) {
            Storage.unlockAchievement('week-streak');
            UI.showNotification('🔥 Achievement Unlocked: Week Warrior!');
            UI.renderAchievements();
        }

        if (streak >= 30 && !achievements.includes('month-streak')) {
            Storage.unlockAchievement('month-streak');
            UI.showNotification('💎 Achievement Unlocked: Month Master!');
            UI.renderAchievements();
        }
    },

    // Refresh insights
    refreshInsights() {
        const analytics = Storage.getAnalytics();
        UI.renderAnalytics(analytics);
    },

    // Export data
    exportData() {
        const data = Storage.exportData();
        API.exportToJSON(data);
    },

    // Reset app
    reset() {
        if (confirm('Are you sure you want to reset all data? This cannot be undone.')) {
            Storage.reset();
            location.reload();
        }
    }
};

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => App.init());
} else {
    App.init();
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + N: Add new habit
    if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        UI.openModal();
    }

    // Ctrl/Cmd + E: Export data
    if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
        e.preventDefault();
        App.exportData();
    }

    // Escape: Close modal
    if (e.key === 'Escape') {
        UI.closeModal();
    }
});

// Service Worker for PWA (optional - can be added later)
if ('serviceWorker' in navigator) {
    // navigator.serviceWorker.register('/sw.js');
}
