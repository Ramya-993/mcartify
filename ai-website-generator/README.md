# Website Generator AI

An AI-powered website builder that generates complete e-commerce websites through natural conversation. Similar to Lovable AI, but focused on e-commerce sites.

![Website Generator AI](https://img.shields.io/badge/version-1.0.0-blue)
![React](https://img.shields.io/badge/React-18.2-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)
![Tailwind](https://img.shields.io/badge/Tailwind-3.4-blue)

## Features

- 🤖 **AI-Powered Generation** - Describe your website in natural language
- 🎨 **Multiple Themes** - 6 pre-built color themes
- 📱 **Responsive Preview** - View on mobile, tablet, and desktop
- 💾 **Project Management** - Save and load multiple projects
- 📦 **Code Export** - Download generated code
- 🔄 **Real-time Updates** - Watch your website build live

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- OpenAI API key

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd website-generator-ai
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file:
```bash
cp .env.example .env
```

4. Add your OpenAI API key to `.env`:
```
VITE_OPENAI_API_KEY=your_openai_api_key_here
```

### Development

Start the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build

Build for production:
```bash
npm run build
```

Preview production build:
```bash
npm run preview
```

## Usage

1. **Start a Conversation**: Type a description of the website you want to build
   - Example: "Create a modern e-commerce website for selling electronics"

2. **AI Generates Code**: The AI will generate complete, working React code

3. **Preview Updates**: Watch the preview panel update in real-time

4. **Customize**: Continue chatting to refine and modify your website

5. **Export**: Download your generated code when ready

## Project Structure

```
src/
├── components/          # React components
│   ├── layout/         # Layout components (SplitView, TopBar)
│   ├── chat/           # Chat interface components
│   └── preview/        # Preview panel components
├── context/            # React context providers
├── hooks/              # Custom React hooks
├── services/           # API and business logic
│   ├── openai/        # OpenAI integration
│   ├── storage/       # LocalStorage management
│   └── codeCompiler/  # Code compilation
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
├── data/               # Static data (themes, prompts)
├── App.tsx            # Main app component
└── main.tsx           # Entry point
```

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Vite** - Build tool
- **OpenAI GPT-4** - AI code generation
- **Lucide React** - Icons

## Features In Detail

### AI Generation
- Natural language understanding
- Complete code generation
- Multiple file support
- Dependency management

### Preview System
- Device simulation (mobile/tablet/desktop)
- Code view mode
- Real-time updates
- Responsive design

### Project Management
- Create/save/load projects
- LocalStorage persistence
- Project history
- Export functionality

## Configuration

### Environment Variables

- `VITE_OPENAI_API_KEY` - Your OpenAI API key (required)

### Customization

- **Themes**: Edit `src/data/themePresets.ts`
- **System Prompts**: Edit `src/data/systemPrompts.ts`
- **Component Templates**: Edit `src/data/componentTemplates.ts`

## Troubleshooting

### API Key Issues
- Make sure your `.env` file exists
- Verify the API key is correct
- Check console for error messages

### Build Errors
- Clear `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Clear cache: `npm run build -- --force`

### Preview Not Updating
- Click the Refresh button in the top bar
- Check browser console for errors

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Acknowledgments

- Built with inspiration from Lovable AI
- Powered by OpenAI GPT-4
- UI components styled with Tailwind CSS

## Support

For issues and questions:
- Open an issue on GitHub
- Check existing documentation
- Review example prompts in `src/data/examplePrompts.ts`

---

**Made with ❤️ using AI**