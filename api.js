// API Manager for HabitFlow AI
const API = {
    // Hugging Face API Configuration
    HF_API_URL: 'https://api-inference.huggingface.co/models',

    // Get API key from localStorage or use a public demo model
    getAPIKey() {
        return localStorage.getItem('hf_api_key');
    },

    setAPIKey(key) {
        localStorage.setItem('hf_api_key', key);
    },

    // Generic API request
    async request(model, data) {
        const apiKey = this.getAPIKey();
        const headers = {
            'Content-Type': 'application/json'
        };

        if (apiKey) {
            headers['Authorization'] = `Bearer ${apiKey}`;
        }

        try {
            const response = await fetch(`${this.HF_API_URL}/${model}`, {
                method: 'POST',
                headers,
                body: JSON.stringify(data)
            });

            if (!response.ok) {
                throw new Error(`API Error: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    },

    // Text generation using Hugging Face
    async generateText(prompt, model = 'facebook/blenderbot-400M-distill') {
        try {
            const response = await this.request(model, {
                inputs: prompt,
                parameters: {
                    max_length: 250,
                    temperature: 0.7,
                    top_p: 0.9,
                    do_sample: true
                }
            });

            return response[0]?.generated_text || this.getFallbackInsight();
        } catch (error) {
            console.error('Text generation failed:', error);
            return this.getFallbackInsight();
        }
    },

    // Sentiment analysis (for mood analysis)
    async analyzeSentiment(text) {
        try {
            const response = await this.request('distilbert-base-uncased-finetuned-sst-2-english', {
                inputs: text
            });

            if (response && response.length > 0) {
                const positive = response.find(r => r.label === 'POSITIVE');
                const negative = response.find(r => r.label === 'NEGATIVE');

                if (positive && negative) {
                    return {
                        sentiment: positive.score > negative.score ? 'positive' : 'negative',
                        confidence: Math.max(positive.score, negative.score)
                    };
                }
            }

            return { sentiment: 'neutral', confidence: 0.5 };
        } catch (error) {
            console.error('Sentiment analysis failed:', error);
            return { sentiment: 'neutral', confidence: 0.5 };
        }
    },

    // Generate AI insights based on user data
    async generateInsights(analytics) {
        const insights = [];

        try {
            // Insight 1: Completion rate feedback
            if (analytics.completionRate >= 80) {
                insights.push({
                    type: 'achievement',
                    title: '🎉 Amazing Progress!',
                    content: `You're completing ${analytics.completionRate}% of your habits! You're in the top tier of habit trackers. Keep up the great work!`
                });
            } else if (analytics.completionRate >= 60) {
                insights.push({
                    type: 'tip',
                    title: '📈 Building Momentum',
                    content: `You're at ${analytics.completionRate}% completion. Try reducing to 2-3 key habits to boost your consistency.`
                });
            } else if (analytics.completionRate > 0) {
                insights.push({
                    type: 'encouragement',
                    title: '💪 Start Small',
                    content: `Completion rate at ${analytics.completionRate}%. Remember: 1 perfect habit beats 10 imperfect ones. Focus on one habit at a time.`
                });
            }

            // Insight 2: Mood correlation
            if (analytics.avgMood > 0) {
                const moodLevel = analytics.avgMood >= 4 ? 'great' :
                                 analytics.avgMood >= 3 ? 'good' :
                                 analytics.avgMood >= 2 ? 'okay' : 'low';

                insights.push({
                    type: 'mood',
                    title: '😊 Mood Analysis',
                    content: `Your average mood is ${moodLevel}. ${this.getMoodTip(analytics.avgMood)}`
                });
            }

            // Insight 3: Streak motivation
            if (analytics.streak >= 30) {
                insights.push({
                    type: 'celebration',
                    title: '🔥 Month Master!',
                    content: `You've maintained a ${analytics.streak}-day streak! You're building life-changing habits. This is huge!`
                });
            } else if (analytics.streak >= 7) {
                insights.push({
                    type: 'motivation',
                    title: '🌟 Week Warrior',
                    content: `${analytics.streak}-day streak! You're in the habit-forming zone. The hardest part is over.`
                });
            } else if (analytics.streak > 0) {
                insights.push({
                    type: 'tip',
                    title: '📊 Building Consistency',
                    content: `${analytics.streak}-day streak. Try to hit 7 days - that's when habits really start to stick!`
                });
            }

            // Insight 4: Top habit focus
            if (analytics.topHabits.length > 0) {
                const topHabit = analytics.topHabits[0];
                insights.push({
                    type: 'focus',
                    title: '🎯 Habit Focus',
                    content: `"${topHabit.habit?.name}" is your most consistent habit (${topHabit.count} completions). ${this.getHabitTip(topHabit.habit?.category)}`
                });
            }

            // Insight 5: Weekly pattern
            const weeklyData = analytics.weeklyData;
            const weekTotal = weeklyData.reduce((sum, day) => sum + day.completed, 0);
            const weekAvg = Math.round(weekTotal / weeklyData.length);

            insights.push({
                type: 'pattern',
                title: '📅 Weekly Summary',
                content: `This week you've averaged ${weekAvg} habit completions per day. ${weekAvg >= analytics.totalHabits * 0.7 ? 'Great consistency!' : 'Room to grow!'}`
            });

            // Generate AI-powered personalized insight
            try {
                const aiInsight = await this.generateText(
                    `Based on this habit tracking data: ${JSON.stringify({
                        completionRate: analytics.completionRate,
                        avgMood: analytics.avgMood,
                        streak: analytics.streak,
                        totalHabits: analytics.totalHabits,
                        topHabits: analytics.topHabits.map(h => h.habit?.name)
                    })}. Give me one short, encouraging tip to improve my habits (under 50 words).`,
                    'facebook/blenderbot-400M-distill'
                );

                if (aiInsight && aiInsight !== this.getFallbackInsight()) {
                    insights.push({
                        type: 'ai',
                        title: '🤖 AI Insight',
                        content: aiInsight.replace(/.*?:\s*/, '').trim().substring(0, 100) + '...'
                    });
                }
            } catch (e) {
                // Fallback to static insight
            }

            return insights;
        } catch (error) {
            console.error('Failed to generate insights:', error);
            return this.getFallbackInsights();
        }
    },

    getMoodTip(moodLevel) {
        const tips = {
            high: 'Your positive mindset is helping you succeed! Keep it up.',
            medium: 'Small mood dips are normal. Try a 5-minute meditation to reset.',
            low: 'Be kind to yourself. Start with just one easy habit today.'
        };
        return moodLevel >= 4 ? tips.high : moodLevel >= 2 ? tips.medium : tips.low;
    },

    getHabitTip(category) {
        const tips = {
            health: 'Exercise is medicine for your brain too!',
            mind: 'Mental clarity comes from consistent practice.',
            work: 'Work habits compound over time.',
            creativity: 'Creative habits need regular watering.',
            social: 'Connection habits fuel your energy.',
            other: 'Every habit you complete is a win!'
        };
        return tips[category] || tips.other;
    },

    getFallbackInsight() {
        const insights = [
            "Focus on one habit at a time for 30 days. Then add another.",
            "The best time to plant a tree was 20 years ago. The second best time is today.",
            "Success is the sum of small efforts repeated day in and day out.",
            "Don't break the chain. Every day counts.",
            "Your future self will thank you for the habits you build today."
        ];
        return insights[Math.floor(Math.random() * insights.length)];
    },

    getFallbackInsights() {
        return [
            {
                type: 'tip',
                title: '💡 Pro Tip',
                content: this.getFallbackInsight()
            },
            {
                type: 'encouragement',
                title: '✨ Keep Going',
                content: 'Every day you show up, you\'re winning. Consistency beats intensity.'
            }
        ];
    },

    // Export/import data
    exportToJSON(data) {
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `habitflow-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
}
