// Storage Manager for HabitFlow AI
const Storage = {
    // Keys
    KEYS: {
        HABITS: 'habitflow_habits',
        ENTRIES: 'habitflow_entries',
        ACHIEVEMENTS: 'habitflow_achievements',
        SETTINGS: 'habitflow_settings',
        STREAK: 'habitflow_streak'
    },

    // Save data to localStorage
    save(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Failed to save data:', error);
            return false;
        }
    },

    // Load data from localStorage
    load(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Failed to load data:', error);
            return null;
        }
    },

    // Remove data from localStorage
    remove(key) {
        localStorage.removeItem(key);
    },

    // Clear all data
    clear() {
        localStorage.clear();
    },

    // Habit operations
    addHabit(habit) {
        const habits = this.getHabits();
        habit.id = Date.now().toString();
        habit.createdAt = new Date().toISOString();
        habits.push(habit);
        this.save(this.KEYS.HABITS, habits);
        return habit;
    },

    getHabits() {
        return this.load(this.KEYS.HABITS) || [];
    },

    updateHabit(id, updates) {
        const habits = this.getHabits();
        const index = habits.findIndex(h => h.id === id);
        if (index !== -1) {
            habits[index] = { ...habits[index], ...updates };
            this.save(this.KEYS.HABITS, habits);
            return habits[index];
        }
        return null;
    },

    deleteHabit(id) {
        const habits = this.getHabits();
        const filtered = habits.filter(h => h.id !== id);
        this.save(this.KEYS.HABITS, filtered);
    },

    // Entry operations
    addEntry(entry) {
        const entries = this.getEntries();
        entry.id = Date.now().toString();
        entry.timestamp = new Date().toISOString();
        entries.push(entry);
        this.save(this.KEYS.ENTRIES, entries);
        return entry;
    },

    getEntries() {
        return this.load(this.KEYS.ENTRIES) || [];
    },

    getEntriesByDate(date) {
        const entries = this.getEntries();
        const dateStr = date.toISOString().split('T')[0];
        return entries.filter(e => e.timestamp.startsWith(dateStr));
    },

    updateEntry(id, updates) {
        const entries = this.getEntries();
        const index = entries.findIndex(e => e.id === id);
        if (index !== -1) {
            entries[index] = { ...entries[index], ...updates };
            this.save(this.KEYS.ENTRIES, entries);
            return entries[index];
        }
        return null;
    },

    deleteEntry(id) {
        const entries = this.getEntries();
        const filtered = entries.filter(e => e.id !== id);
        this.save(this.KEYS.ENTRIES, filtered);
    },

    // Achievement operations
    unlockAchievement(achievementId) {
        const achievements = this.getAchievements();
        if (!achievements.includes(achievementId)) {
            achievements.push(achievementId);
            this.save(this.KEYS.ACHIEVEMENTS, achievements);
            return true;
        }
        return false;
    },

    getAchievements() {
        return this.load(this.KEYS.ACHIEVEMENTS) || [];
    },

    // Streak operations
    updateStreak(days) {
        this.save(this.KEYS.STREAK, {
            count: days,
            lastUpdate: new Date().toISOString()
        });
    },

    getStreak() {
        const streak = this.load(this.KEYS.STREAK);
        return streak ? streak.count : 0;
    },

    // Settings operations
    saveSettings(settings) {
        const current = this.getSettings();
        this.save(this.KEYS.SETTINGS, { ...current, ...settings });
    },

    getSettings() {
        return this.load(this.KEYS.SETTINGS) || {
            theme: 'dark',
            notifications: true,
            language: 'en'
        };
    },

    // Analytics
    getAnalytics() {
        const entries = this.getEntries();
        const habits = this.getHabits();

        // Calculate completion rate
        const totalHabits = habits.length;
        const completedHabits = entries.filter(e => e.type === 'habit' && e.completed).length;
        const completionRate = totalHabits > 0 ? (completedHabits / totalHabits) * 100 : 0;

        // Get mood trend (last 7 days)
        const moodEntries = entries
            .filter(e => e.type === 'mood')
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, 7);

        const avgMood = moodEntries.length > 0
            ? moodEntries.reduce((sum, e) => sum + e.mood, 0) / moodEntries.length
            : 0;

        // Get most active habits
        const habitCounts = {};
        entries.filter(e => e.type === 'habit').forEach(e => {
            habitCounts[e.habitId] = (habitCounts[e.habitId] || 0) + 1;
        });

        const topHabits = Object.entries(habitCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([id, count]) => {
                const habit = habits.find(h => h.id === id);
                return { habit, count };
            });

        // Get weekly data for chart
        const weeklyData = this.getWeeklyData();

        return {
            completionRate: Math.round(completionRate),
            avgMood: Math.round(avgMood),
            totalEntries: entries.length,
            totalHabits,
            topHabits,
            weeklyData,
            streak: this.getStreak()
        };
    },

    getWeeklyData() {
        const entries = this.getEntries();
        const habits = this.getHabits();
        const days = [];

        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const dayEntries = entries.filter(e => e.timestamp.startsWith(dateStr));

            const completed = dayEntries
                .filter(e => e.type === 'habit' && e.completed)
                .length;
            const total = habits.length;

            days.push({
                date: date.toLocaleDateString('en-US', { weekday: 'short' }),
                completed,
                total,
                mood: dayEntries.find(e => e.type === 'mood')?.mood || 0
            });
        }

        return days;
    },

    // Export/Import
    exportData() {
        const data = {
            habits: this.getHabits(),
            entries: this.getEntries(),
            achievements: this.getAchievements(),
            streak: this.getStreak(),
            settings: this.getSettings(),
            exportedAt: new Date().toISOString()
        };
        return JSON.stringify(data, null, 2);
    },

    importData(jsonString) {
        try {
            const data = JSON.parse(jsonString);
            this.save(this.KEYS.HABITS, data.habits || []);
            this.save(this.KEYS.ENTRIES, data.entries || []);
            this.save(this.KEYS.ACHIEVEMENTS, data.achievements || []);
            this.save(this.KEYS.SETTINGS, data.settings || {});
            if (data.streak) {
                this.save(this.KEYS.STREAK, {
                    count: data.streak,
                    lastUpdate: new Date().toISOString()
                });
            }
            return true;
        } catch (error) {
            console.error('Failed to import data:', error);
            return false;
        }
    },

    // Reset everything
    reset() {
        Object.values(this.KEYS).forEach(key => this.remove(key));
    }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Storage;
}
