# CodeAlpha_Calculator

A polished, responsive calculator built with HTML, CSS, and vanilla JavaScript. It features a glass-style interface, live calculation preview, keyboard controls, recent calculation history, and a switchable dark/light theme.

## Features

- Addition, subtraction, multiplication, division, percentages, and decimals
- Live result preview and calculation history
- Clear all and delete-last controls
- Keyboard support: number keys, `+`, `-`, `*`, `/`, `%`, `.`, `Enter`, `Backspace`, and `Escape`
- Division-by-zero messaging
- Dark/light theme preference saved in the browser
- Responsive layout, accessible labels, and reduced-motion support
- Safe expression parser; no `eval()` or third-party JavaScript libraries

Percentages are applied to the preceding value (`25%` becomes `0.25`).

## Run with VS Code Live Server

1. Open this folder in Visual Studio Code.
2. Install the **Live Server** extension if it is not already installed.
3. Open `index.html` in the editor.
4. Right-click the file and choose **Open with Live Server** (or select **Go Live** in the status bar).
5. Your browser will open the calculator. Changes to the files will reload automatically.

No build step, package installation, or local server configuration is required. The optional Google Fonts connection uses an internet connection; system sans-serif fonts are used if the font service is unavailable.

## Project files

```text
CodeAlpha_Calculator/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Upload to GitHub

1. Create a GitHub repository named **CodeAlpha_Calculator**.
2. In VS Code, open the project folder and use **Source Control → Initialize Repository** if it is not already a Git repository.
3. Stage the project files, enter a commit message such as `Build modern interactive calculator`, and commit.
4. Select **Publish to GitHub** in Source Control, sign in if prompted, choose the repository name, and confirm whether it should be public or private.

Alternatively, create the repository on GitHub first, then use the repository's provided Git commands in the VS Code terminal to add the remote and push the project.

## Short video demonstration checklist

- Show the calculator on desktop and a narrow/mobile viewport.
- Demonstrate `+`, `−`, `×`, `÷`, decimals, and `%` with the live preview.
- Show `AC`, `DEL`, and the division-by-zero message.
- Calculate with the keyboard using `Enter`, `Backspace`, and `Escape`.
- Show a few calculations appearing in Recent activity, then clear the history.
- Toggle dark/light themes and show that the chosen theme remains after reloading.
- End with the project files and README visible.
