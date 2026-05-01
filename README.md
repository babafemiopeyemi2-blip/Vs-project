# Web-based VS Code Clone

A lightweight, premium, and interactive browser-based replica of Visual Studio Code built with pure web technologies (HTML, CSS, JavaScript). 

![VS Code Clone](favicon.png)

## 🌟 Features

- **Monaco Editor Integration**: Full syntax highlighting, code completion, and snippets for multiple languages powered by the same editor that drives the real VS Code.
- **Virtual File Explorer**: A functional sidebar to navigate, open, create, and delete files within a virtualized project structure.
- **Terminal Simulation**: An interactive bottom panel terminal that processes basic simulated commands.
- **Premium Aesthetics**: A sleek, dark-themed UI featuring glassmorphism, fluid animations, and a customized modern design system.
- **Resizable Layout**: Drag-to-resize sidebars and panels utilizing optimized `requestAnimationFrame` handling for buttery-smooth interaction.
- **Zero Dependencies**: Entirely frontend-based; runs directly in the browser without requiring a backend server.

## 🚀 Getting Started

This project is fully static. You can run it locally or deploy it instantly to any static hosting service.

### Running Locally

1. Clone or download the repository.
2. Open `index.html` in your web browser. 
   *(Alternatively, run a local server like `npx http-server` or `python -m http.server` in the project directory for the best experience).*

### Deployment

The codebase is optimized for easy deployment to services like **Tiiny Host**, **GitHub Pages**, **Vercel**, or **Netlify**.
Simply upload or link the root directory containing `index.html`, `style.css`, and `script.js` to your preferred hosting provider.

## 🛠️ Technologies Used

- **HTML5** for semantic layout structure.
- **Vanilla CSS3** for styling, utilizing a custom CSS-variable design system and hardware-accelerated animations.
- **Vanilla JavaScript (ES6)** for the core application logic, encapsulated in an Object-Oriented structure.
- **Monaco Editor** via CDN for the text editing experience.
- **FontAwesome & Codicons** for standard UI iconography.
- **Google Fonts** (Inter & Cascadia Code) for premium typography.

## 📝 License

This project is open-source and available for educational and personal use.
