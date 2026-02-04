# 🌊 HabitFlow AI

**Your intelligent habit companion powered by AI** - Track habits, get personalized insights, and build lasting habits with the help of AI.

> Turn intention into action, one day at a time.

---

## ✨ Features

### 📋 Habit Tracking
- Create custom habits with emojis and goals
- Track daily completion
- Organize habits by category (Health, Mind, Work, Creativity, Social)

### 😊 Mood Tracking
- Daily mood check-in with emoji selection
- Add notes to capture how you feel
- AI analyzes mood patterns over time

### 🤖 AI-Powered Insights
- Personalized feedback based on your data
- Tips to improve habit consistency
- Motivational messages tailored to your progress
- Pattern recognition in your habits and mood

### 📊 Progress Visualization
- Weekly progress chart
- Completion rate tracking
- Streak counter
- Achievement system

### 🏆 Gamification
- Unlock achievements as you progress
- First habit, Week Warrior, Month Master, Perfect Day
- Visual rewards for milestones

### 💾 Data Privacy
- All data stored locally in your browser
- No account required
- Export your data anytime
- Complete control over your information

---

## 🚀 Getting Started

### Live Demo

Visit the live app: **[https://awesomejerryshen.github.io/habitflow-ai/](https://awesomejerryshen.github.io/habitflow-ai/)**

### Local Development

1. **Clone the repository**

```bash
git clone https://github.com/awesomejerryshen/habitflow-ai.git
cd habitflow-ai
```

2. **Start a local server**

```bash
# Using Python 3
python -m http.server 8000

# Using Node.js
npx http-server -p 8000

# Using PHP
php -S localhost:8000
```

3. **Open in browser**

Navigate to `http://localhost:8000`

---

## 📖 How to Use

### 1. Add Your First Habit

Click the **"+ Add Habit"** button and:
- Enter a habit name (e.g., "Morning meditation")
- Choose an emoji (e.g., 🧘)
- Set a daily goal (optional, e.g., "10 minutes")
- Select a category

### 2. Track Your Mood

Each day, click on the emoji that represents how you feel:
- 😄 Great
- 🙂 Good
- 😐 Okay
- 😔 Low
- 😢 Bad

Add a note if you want to capture more details.

### 3. Complete Your Habits

Click **"Mark Complete"** on each habit you finish today.
Watch your streak grow!

### 4. View AI Insights

Scroll down to see personalized insights based on your data.
Click **"Refresh Insights"** to get new AI-powered recommendations.

### 5. Unlock Achievements

- 🌟 **First Step**: Create your first habit
- 🔥 **Week Warrior**: 7-day streak
- 💎 **Month Master**: 30-day streak
- ✨ **Perfect Day**: Complete all habits in one day

---

## 🤖 AI Features

### Insight Generation

HabitFlow AI uses **Hugging Face's Inference API** to generate personalized insights:

- Analyzes your habit completion patterns
- Correlates mood with habit performance
- Provides actionable recommendations
- Adapts feedback based on your progress

### How It Works

1. **Data Collection**: Your habits, completions, and mood entries are collected
2. **Pattern Analysis**: AI analyzes trends in your data
3. **Personalization**: Insights are tailored to your unique patterns
4. **Privacy**: All analysis happens client-side; no personal data leaves your browser

### Custom AI Model (Optional)

If you want to use your own Hugging Face API key for better insights:

```javascript
// Open browser console and run:
localStorage.setItem('hf_api_key', 'your-api-key-here');
// Then refresh the page
```

Get your free API key: [https://huggingface.co/settings/tokens](https://huggingface.co/settings/tokens)

---

## 🛠️ Tech Stack

### Frontend
- **HTML5** - Structure
- **CSS3** - Styling with custom properties and flexbox/grid
- **Vanilla JavaScript** - No frameworks needed!

### APIs
- **Hugging Face Inference API** - Free AI model inference
- **Local Storage** - Data persistence

### Deployment
- **GitHub Pages** - Free hosting

---

## 📁 Project Structure

```
habitflow-ai/
├── index.html          # Main application
├── styles.css          # All styles
├── app.js             # Main app logic
├── storage.js         # Local storage management
├── api.js             # AI API integration
├── ui.js              # UI rendering and interactions
└── README.md          # This file
```

---

## 🎨 Features in Detail

### Habit Management
- Create unlimited habits
- Custom emojis for each habit
- Categories for organization
- Daily goals and reminders
- Delete habits when no longer needed

### Mood Tracking
- 5-point scale (1-5)
- Daily notes
- Historical tracking
- Mood-habit correlation analysis

### Analytics Dashboard
- Completion rate visualization
- Streak counter
- Weekly trend charts
- Top habits overview

### AI Insights
- Personalized recommendations
- Progress feedback
- Motivational messages
- Actionable tips

### Achievements
- Visual badges
- Unlock conditions
- Progress tracking
- Celebration notifications

---

## 🔒 Privacy & Security

- **All data stored locally** in your browser's localStorage
- **No server-side storage** - Your data never leaves your device
- **No account required** - Start using immediately
- **Export capability** - Download your data anytime
- **No tracking** - No analytics or user tracking

---

## 📱 Browser Support

- ✅ Chrome/Edge (recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Mobile browsers

**Minimum requirements:**
- Modern browser with ES6 support
- LocalStorage enabled
- JavaScript enabled

---

## 🎯 Keyboard Shortcuts

- **Ctrl/Cmd + N** - Add new habit
- **Ctrl/Cmd + E** - Export data
- **Escape** - Close modal

---

## 📊 Data Export

Export your complete data anytime:

1. Open browser console (F12)
2. Run: `App.exportData()`
3. Data downloads as JSON

Or manually:

```javascript
const data = Storage.exportData();
console.log(data);
```

---

## 🔄 Data Reset

To reset all data:

```javascript
App.reset();
```

⚠️ **Warning**: This cannot be undone!

---

## 🛣️ Roadmap

### Phase 1: Current ✅
- [x] Basic habit tracking
- [x] Mood tracking
- [x] AI insights
- [x] Achievements
- [x] Progress visualization

### Phase 2: Coming Soon
- [ ] Dark/Light theme toggle
- [ ] Habit reminders (notifications)
- [ ] Data backup to cloud (optional)
- [ ] Habit templates
- [ ] Streak freeze feature

### Phase 3: Future
- [ ] Mobile app (React Native)
- [ ] Social features (share progress)
- [ ] Habit challenges with friends
- [ ] Advanced analytics dashboard
- [ ] Integration with fitness trackers

---

## 🤝 Contributing

Contributions are welcome! Feel free to:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

**Areas for contribution:**
- UI/UX improvements
- New AI insight patterns
- Additional achievement badges
- Bug fixes
- Documentation

---

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

---

## 👨‍💻 Author

Created by **AwesomeJerry**

- GitHub: [@awesomejerryshen](https://github.com/awesomejerryshen)

---

## 🙏 Acknowledgments

- **Hugging Face** - For providing free AI inference API
- **Inspiration** - From habit tracking apps and behavioral psychology
- **Design** - Modern dark theme with gradient accents

---

## 💡 Philosophy

> "We are what we repeatedly do. Excellence, then, is not an act, but a habit." — Aristotle

HabitFlow AI believes in:
1. **Start Small** - One habit at a time
2. **Consistency over Intensity** - Daily wins matter most
3. **Positive Reinforcement** - Celebrate progress
4. **Self-Compassion** - Be kind when you slip
5. **Data-Informed** - Use insights, but trust your intuition

---

## 📞 Support

Having issues? Want to suggest a feature?

- Open an issue on GitHub
- Check existing issues and discussions
- Share your feedback!

---

**Made with ❤️ using AI | Powered by OpenClaw**

---

## 🌟 Star History

If you like this project, please give it a star! ⭐

[![Star History Chart](https://api.star-history.com/svg?repos=awesomejerryshen/habitflow-ai&type=Date)](https://star-history.com/#awesomejerryshen/habitflow-ai&Date)
