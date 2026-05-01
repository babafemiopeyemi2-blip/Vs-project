// script.js

class VSCodeClone {
    constructor() {
        this.monacoEditor = null;
        this.openTabs = [];
        this.activeTabId = null;
        this.fileSystem = this.getDefaultFileSystem();
        
        this.dom = {
            container: document.querySelector('.vscode-app'),
            editorContainer: document.getElementById('monaco-editor-container'),
            sidebar: document.getElementById('sidebar'),
            sidebarTitle: document.getElementById('sidebar-title'),
            sidebarContent: document.getElementById('sidebar-content'),
            bottomPanel: document.getElementById('bottom-panel'),
            tabsContainer: document.getElementById('editor-tabs'),
            termInput: document.getElementById('terminal-input'),
            termOutput: document.getElementById('terminal-output'),
            panelContent: document.getElementById('terminal-content'),
            langStatus: document.getElementById('status-language'),
            lineColStatus: document.getElementById('status-line-col')
        };
        
        this.init();
    }

    getDefaultFileSystem() {
        return {
            id: "root", name: "vscode-clone-project", type: "folder", expanded: true,
            children: [
                { id: "1", name: "index.html", type: "file", language: "html", content: "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"UTF-8\">\n  <title>Tiiny Host Project</title>\n</head>\n<body>\n  <h1>Welcome to VS Code Clone</h1>\n  <p>Ready to host on Tiiny Host!</p>\n</body>\n</html>" },
                { id: "2", name: "style.css", type: "file", language: "css", content: "body {\n  background-color: #111111;\n  color: #d4d4d4;\n  font-family: 'Inter', sans-serif;\n}" },
                { id: "3", name: "script.js", type: "file", language: "javascript", content: "console.log('Project initialized successfully.');\n\nfunction start() {\n  // Add your logic here\n}" }
            ]
        };
    }

    init() {
        this.initMonaco();
        this.initResizers();
        this.renderExplorer();
        this.initActivityBar();
        this.initTerminal();
        this.initKeyboardShortcuts();
        this.initContextMenu();
        this.initDropdowns();
        
        // Remove boot animation class after load
        setTimeout(() => {
            this.dom.container.style.opacity = '1';
        }, 500);
    }

    initMonaco() {
        require.config({ paths: { vs: 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.44.0/min/vs' } });
        require(['vs/editor/editor.main'], () => {
            this.monacoEditor = monaco.editor.create(this.dom.editorContainer, {
                value: '',
                language: 'html',
                theme: 'vs-dark',
                fontSize: 14,
                fontFamily: "'Cascadia Code', Consolas, monospace",
                lineHeight: 22,
                minimap: { enabled: true, renderCharacters: false },
                automaticLayout: true,
                wordWrap: 'off',
                scrollBeyondLastLine: false,
                smoothScrolling: true,
                cursorBlinking: 'smooth',
                cursorSmoothCaretAnimation: 'on',
                formatOnPaste: true,
                tabSize: 4
            });

            this.setupSnippets();

            this.monacoEditor.onDidChangeCursorPosition((e) => {
                this.dom.lineColStatus.textContent = `Ln ${e.position.lineNumber}, Col ${e.position.column}`;
            });

            // Open index.html by default if available
            const defaultFile = this.fileSystem.children.find(f => f.name === 'index.html');
            if (defaultFile) this.openFile(defaultFile);
        });
    }

    setupSnippets() {
        monaco.languages.registerCompletionItemProvider('html', {
            provideCompletionItems: (model, position) => {
                const word = model.getWordUntilPosition(position);
                const range = {
                    startLineNumber: position.lineNumber, endLineNumber: position.lineNumber,
                    startColumn: word.startColumn, endColumn: word.endColumn
                };
                const suggestions = [
                    { label: '!', kind: monaco.languages.CompletionItemKind.Snippet, insertText: '<!DOCTYPE html>\n<html lang="en">\n<head>\n\t<meta charset="UTF-8">\n\t<meta name="viewport" content="width=device-width, initial-scale=1.0">\n\t<title>${1:Document}</title>\n</head>\n<body>\n\t$0\n</body>\n</html>', insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, documentation: 'HTML5 boilerplate', range }
                ];
                return { suggestions };
            }
        });
    }

    initResizers() {
        const sidebarResizer = document.getElementById('sidebar-resizer');
        const panelResizer = document.getElementById('panel-resizer');
        let isResizingSidebar = false;
        let isResizingPanel = false;

        sidebarResizer.addEventListener('mousedown', (e) => {
            isResizingSidebar = true;
            sidebarResizer.classList.add('active');
            document.body.style.cursor = 'col-resize';
            e.preventDefault();
        });

        panelResizer.addEventListener('mousedown', (e) => {
            isResizingPanel = true;
            panelResizer.classList.add('active');
            document.body.style.cursor = 'row-resize';
            e.preventDefault();
        });

        window.addEventListener('mousemove', (e) => {
            if (isResizingSidebar) {
                // Request animation frame for smooth resizing
                requestAnimationFrame(() => {
                    const newWidth = e.clientX - 50; // Activity bar width
                    if (newWidth > 150 && newWidth < 600) this.dom.sidebar.style.width = newWidth + 'px';
                });
            } else if (isResizingPanel) {
                requestAnimationFrame(() => {
                    const bottomOffset = window.innerHeight - e.clientY - 24; // Status bar height
                    if (bottomOffset > 100 && bottomOffset < window.innerHeight - 200)
                        this.dom.bottomPanel.style.height = bottomOffset + 'px';
                });
            }
        });

        window.addEventListener('mouseup', () => {
            if (isResizingSidebar) { isResizingSidebar = false; sidebarResizer.classList.remove('active'); document.body.style.cursor = 'default'; }
            if (isResizingPanel) { isResizingPanel = false; panelResizer.classList.remove('active'); document.body.style.cursor = 'default'; }
        });
    }

    renderExplorer() {
        this.dom.sidebarContent.innerHTML = '';
        this.dom.sidebarContent.appendChild(this.createTreeNode(this.fileSystem, 0));
    }

    createTreeNode(node, depth) {
        const el = document.createElement('div');
        el.className = 'tree-node';
        const nodeRow = document.createElement('div');
        nodeRow.className = 'tree-node-row';
        nodeRow.style.paddingLeft = (depth * 15 + 10) + 'px';

        const iconEl = document.createElement('i');
        if (node.type === 'folder') {
            iconEl.className = node.expanded ? 'fa-solid fa-chevron-down folder-icon' : 'fa-solid fa-chevron-right folder-icon';
            iconEl.style.marginRight = '6px'; iconEl.style.width = '12px';
        } else {
            if (node.name.endsWith('.html')) iconEl.className = 'fa-brands fa-html5 file-icon html-icon';
            else if (node.name.endsWith('.css')) iconEl.className = 'fa-brands fa-css3-alt file-icon css-icon';
            else if (node.name.endsWith('.js')) iconEl.className = 'fa-brands fa-js file-icon js-icon';
            else iconEl.className = 'fa-regular fa-file file-icon';
            iconEl.style.marginRight = '6px'; iconEl.style.width = '14px'; iconEl.style.textAlign = 'center';
        }

        const nameEl = document.createElement('span');
        nameEl.textContent = node.name;
        nodeRow.appendChild(iconEl);
        nodeRow.appendChild(nameEl);
        el.appendChild(nodeRow);

        nodeRow.addEventListener('click', (e) => {
            e.stopPropagation();
            if (node.type === 'folder') { 
                node.expanded = !node.expanded; 
                this.renderExplorer(); 
            } else {
                this.openFile(node);
            }
            
            // Highlight active node
            document.querySelectorAll('.tree-node-row').forEach(r => r.classList.remove('active'));
            nodeRow.classList.add('active');
        });

        if (node.type === 'folder' && node.expanded && node.children) {
            const childrenContainer = document.createElement('div');
            node.children.forEach(child => childrenContainer.appendChild(this.createTreeNode(child, depth + 1)));
            el.appendChild(childrenContainer);
        }
        return el;
    }

    openFile(node) {
        if (!this.openTabs.find(t => t.id === node.id)) this.openTabs.push(node);
        this.activeTabId = node.id;
        this.renderTabs();
        this.renderEditor();
    }

    renderTabs() {
        this.dom.tabsContainer.innerHTML = '';
        this.openTabs.forEach(tabData => {
            const tabEl = document.createElement('div');
            tabEl.className = 'tab ' + (tabData.id === this.activeTabId ? 'active' : '');
            
            let iconClass = 'fa-regular fa-file', iconColor = '#cccccc';
            if (tabData.name.endsWith('.html')) { iconClass = 'fa-brands fa-html5'; iconColor = '#e34c26'; }
            if (tabData.name.endsWith('.css')) { iconClass = 'fa-brands fa-css3-alt'; iconColor = '#264de4'; }
            if (tabData.name.endsWith('.js')) { iconClass = 'fa-brands fa-js'; iconColor = '#f7df1e'; }
            
            tabEl.innerHTML = `<i class="tab-icon ${iconClass}" style="color:${iconColor}"></i><span>${tabData.name}</span><i class="fa-solid fa-xmark tab-close"></i>`;
            
            tabEl.addEventListener('click', () => { 
                this.activeTabId = tabData.id; 
                this.renderTabs(); 
                this.renderEditor(); 
            });
            
            tabEl.querySelector('.tab-close').addEventListener('click', (e) => { 
                e.stopPropagation(); 
                this.closeTab(tabData.id); 
            });
            
            this.dom.tabsContainer.appendChild(tabEl);
        });
    }

    closeTab(id) {
        const index = this.openTabs.findIndex(t => t.id === id);
        if (index !== -1) {
            this.openTabs.splice(index, 1);
            this.activeTabId = this.openTabs.length > 0 ? this.openTabs[Math.max(0, index - 1)].id : null;
            this.renderTabs();
            this.renderEditor();
        }
    }

    renderEditor() {
        if (!this.monacoEditor) return;
        if (this.activeTabId) {
            const activeTab = this.openTabs.find(t => t.id === this.activeTabId);
            const lang = activeTab.language || 'plaintext';
            const model = monaco.editor.createModel(activeTab.content || '', lang);
            this.monacoEditor.setModel(model);
            
            model.onDidChangeContent(() => { activeTab.content = this.monacoEditor.getValue(); });
            this.dom.langStatus.textContent = lang.toUpperCase();
            this.monacoEditor.updateOptions({ readOnly: false });
        } else {
            this.monacoEditor.setModel(monaco.editor.createModel('', 'plaintext'));
            this.monacoEditor.updateOptions({ readOnly: true });
            this.dom.langStatus.textContent = 'Plain Text';
        }
    }

    initActivityBar() {
        const activityIcons = document.querySelectorAll('.activity-top .activity-icon');
        activityIcons.forEach(icon => {
            icon.addEventListener('click', () => {
                activityIcons.forEach(i => i.classList.remove('active'));
                icon.classList.add('active');
                const panel = icon.getAttribute('data-panel');
                this.dom.sidebarTitle.textContent = panel.replace('-', ' ').toUpperCase();
                
                if (panel === 'explorer') {
                    this.renderExplorer();
                } else {
                    this.dom.sidebarContent.innerHTML = `
                        <div style="padding:20px;text-align:center;color:#858585;opacity:0;animation:appBoot 0.3s forwards;">
                            <i class="${icon.querySelector('i').className}" style="font-size:48px;margin-bottom:15px;display:block;"></i>
                            <p>${panel} feature coming soon.</p>
                        </div>`;
                }
            });
        });
    }

    initTerminal() {
        this.dom.termInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const cmd = this.dom.termInput.value.trim();
                if (cmd) {
                    this.dom.termOutput.innerHTML += `<div><span class="prompt">PS C:\\tiiny-host\\vscode-clone&gt;</span> ${this.escapeHtml(cmd)}</div>`;
                    this.processCommand(cmd, this.dom.termOutput);
                    this.dom.termInput.value = '';
                    this.dom.panelContent.scrollTop = this.dom.panelContent.scrollHeight;
                }
            }
        });
    }

    processCommand(cmd, outputEl) {
        const args = cmd.split(' ');
        const command = args[0].toLowerCase();
        const outputDiv = document.createElement('div');
        outputDiv.style.marginBottom = '5px';

        if (command === 'help') {
            outputDiv.innerHTML = `Available commands:<br>help - Show this message<br>clear - Clear the terminal<br>echo - Print text<br>host - Prepare for Tiiny Host`;
        } else if (command === 'clear') {
            outputEl.innerHTML = ''; return;
        } else if (command === 'echo') {
            outputDiv.textContent = args.slice(1).join(' ');
        } else if (command === 'host') {
             outputDiv.innerHTML = `<span style="color:#4CAF50;">Project optimized and ready for Tiiny Host!</span>`;
        } else {
            outputDiv.innerHTML = `<span style="color:#f48771;">'${this.escapeHtml(command)}' is not recognized as an internal or external command.</span>`;
        }
        if (outputDiv.innerHTML) outputEl.appendChild(outputDiv);
    }

    escapeHtml(unsafe) {
        return unsafe.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;");
    }

    initKeyboardShortcuts() {
        window.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch (e.key.toLowerCase()) {
                    case 's':
                        e.preventDefault();
                        if (this.monacoEditor) {
                            // Subtle save flash
                            this.dom.editorContainer.style.opacity = '0.7';
                            setTimeout(() => this.dom.editorContainer.style.opacity = '1', 100);
                        }
                        break;
                    case '`':
                        e.preventDefault();
                        const isHidden = this.dom.bottomPanel.style.display === 'none';
                        this.dom.bottomPanel.style.display = isHidden ? 'flex' : 'none';
                        break;
                }
            }
        });
    }

    initContextMenu() {
        const contextMenu = document.createElement('div');
        contextMenu.className = 'context-menu';
        contextMenu.innerHTML = `
            <div class="context-item" id="ctx-new-file">New File</div>
            <div class="context-item" id="ctx-new-folder">New Folder</div>
            <div class="context-separator"></div>
            <div class="context-item" id="ctx-delete">Delete</div>
        `;
        document.body.appendChild(contextMenu);

        let activeNodeForContext = null;

        this.dom.sidebarContent.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            const row = e.target.closest('.tree-node-row');
            if (row) {
                document.querySelectorAll('.tree-node-row').forEach(r => r.classList.remove('active'));
                row.classList.add('active');
                const nameNode = row.querySelector('span');
                if (nameNode) activeNodeForContext = this.findNodeByName(this.fileSystem, nameNode.textContent);
            } else {
                activeNodeForContext = this.fileSystem;
            }
            contextMenu.style.display = 'block';
            contextMenu.style.left = e.pageX + 'px';
            contextMenu.style.top = e.pageY + 'px';
        });

        document.addEventListener('click', () => {
            contextMenu.style.display = 'none';
        });

        document.getElementById('ctx-new-file').addEventListener('click', () => {
            const name = prompt("Enter file name:");
            if (name && activeNodeForContext) {
                const parent = activeNodeForContext.type === 'folder' ? activeNodeForContext : this.fileSystem;
                if (!parent.children) parent.children = [];
                parent.children.push({ id: Date.now().toString(), name, type: 'file', content: '' });
                this.renderExplorer();
            }
        });

        document.getElementById('ctx-delete').addEventListener('click', () => {
            if (activeNodeForContext && activeNodeForContext.id !== 'root') {
                if (confirm(`Delete '${activeNodeForContext.name}'?`)) {
                    this.removeNode(this.fileSystem, activeNodeForContext.id);
                    this.closeTab(activeNodeForContext.id);
                    this.renderExplorer();
                }
            }
        });
    }

    findNodeByName(node, name) {
        if (node.name === name) return node;
        if (node.children) for (let c of node.children) { const f = this.findNodeByName(c, name); if (f) return f; }
        return null;
    }

    removeNode(parent, id) {
        if (parent.children) {
            const i = parent.children.findIndex(c => c.id === id);
            if (i > -1) { parent.children.splice(i, 1); return true; }
            for (let c of parent.children) if (this.removeNode(c, id)) return true;
        }
        return false;
    }

    initDropdowns() {
        const menuData = {
            'menu-file': [{ label: 'New File', shortcut: 'Ctrl+N' }, { type: 'separator' }, { label: 'Save', shortcut: 'Ctrl+S' }],
            'menu-edit': [{ label: 'Undo', shortcut: 'Ctrl+Z' }, { label: 'Redo', shortcut: 'Ctrl+Y' }],
            'menu-view': [{ label: 'Explorer', shortcut: 'Ctrl+Shift+E' }, { label: 'Terminal', shortcut: 'Ctrl+`' }]
        };

        const menuItems = document.querySelectorAll('.title-bar-menu .menu-item');
        let activeDropdown = null;

        const closeDropdown = () => {
            if (activeDropdown) { activeDropdown.remove(); activeDropdown = null; }
            document.querySelectorAll('.menu-item').forEach(m => m.classList.remove('active'));
        };

        const showDropdown = (anchor, menuId) => {
            closeDropdown();
            const data = menuData[menuId];
            if (!data) return;
            anchor.classList.add('active');
            const dropdown = document.createElement('div');
            dropdown.className = 'dropdown-menu active';
            dropdown.id = `dropdown-${menuId}`;
            const rect = anchor.getBoundingClientRect();
            dropdown.style.left = rect.left + 'px';
            
            data.forEach(entry => {
                if (entry.type === 'separator') {
                    const sep = document.createElement('div'); sep.className = 'dropdown-separator'; dropdown.appendChild(sep);
                } else {
                    const row = document.createElement('div');
                    row.className = 'dropdown-item';
                    row.innerHTML = `<span>${entry.label}</span>${entry.shortcut ? `<span class="shortcut">${entry.shortcut}</span>` : ''}`;
                    row.addEventListener('click', () => closeDropdown());
                    dropdown.appendChild(row);
                }
            });
            document.body.appendChild(dropdown);
            activeDropdown = dropdown;
        };

        menuItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                if (activeDropdown && activeDropdown.id === `dropdown-${item.id}`) closeDropdown();
                else showDropdown(item, item.id);
            });
            item.addEventListener('mouseenter', () => { if (activeDropdown) showDropdown(item, item.id); });
        });

        document.addEventListener('click', closeDropdown);
    }
}

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
    window.app = new VSCodeClone();
});
