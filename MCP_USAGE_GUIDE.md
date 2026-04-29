# MCP Usage Guide for Aura Life

This guide explains how to use the MCP (Model Context Protocol) servers configured in your Aura Life project.

## 🎯 Configured MCP Servers

### 1. **Filesystem MCP** ✅ Active
**Purpose:** Advanced file operations and project management

**What you can do:**
- 📁 **Bulk File Operations**: Create, read, update multiple files at once
- 🔍 **Smart Search**: Find files by content, name, or pattern
- 📊 **Project Analysis**: Analyze code structure and dependencies
- 🎨 **Template Generation**: Generate component templates automatically
- 📝 **Documentation**: Auto-generate documentation from code
- 🗂️ **File Organization**: Organize and restructure project files

**Example Commands:**
```
"Create a new React component called TaskTimer with hooks"
"Find all files that use useRoadmapStore"
"List all TypeScript files in the components folder"
"Search for TODO comments in the codebase"
"Generate a README for the roadmap feature"
```

**Auto-approved Actions:**
- `read_file` - Read file contents
- `read_multiple_files` - Read multiple files at once
- `list_directory` - List directory contents
- `search_files` - Search for files
- `get_file_info` - Get file metadata

---

### 2. **Memory MCP** ✅ Active
**Purpose:** AI-powered context memory and knowledge graph

**What you can do:**
- 🧠 **Remember Context**: AI remembers your preferences and patterns
- 📚 **Knowledge Graph**: Build relationships between concepts
- 💡 **Smart Suggestions**: Get personalized recommendations
- 🎯 **Context-Aware**: AI understands your project structure
- 📈 **Learning**: System learns from your usage patterns
- 🔗 **Entity Relations**: Track relationships between features

**Example Commands:**
```
"Remember that I prefer using Zustand for state management"
"What are the main features of this project?"
"Show me the relationship between Skills and Tasks"
"What patterns have I been using for components?"
"Suggest improvements based on my coding style"
```

**Auto-approved Actions:**
- `create_entities` - Create knowledge entities
- `create_relations` - Create relationships
- `search_nodes` - Search knowledge graph
- `open_nodes` - Access stored knowledge
- `read_graph` - Read knowledge graph

---

### 3. **Playwright MCP** ⏸️ Disabled (Enable when needed)
**Purpose:** Browser automation and testing

**What you can do:**
- 🧪 **Automated Testing**: Run UI tests automatically
- 📸 **Screenshots**: Capture app screenshots
- 🎬 **User Flows**: Test complete user journeys
- 🐛 **Bug Reproduction**: Reproduce and document bugs
- 📊 **Visual Testing**: Compare UI changes

---

## 🚀 How to Use

### Basic Usage:
Just ask me naturally! For example:

**Filesystem MCP:**
```
"Show me all the canvas-related files"
"Create a new utility function for date formatting"
"Find where we're using localStorage"
```

**Memory MCP:**
```
"Remember that I want to add dark mode later"
"What features are we planning to add?"
"Show me the architecture of the roadmap system"
```

### Advanced Usage:

**1. Code Generation:**
```
"Create a new feature component for exporting roadmaps as PDF"
"Generate a custom hook for managing canvas state"
```

**2. Project Analysis:**
```
"Analyze the component structure and suggest improvements"
"Find all unused imports in the project"
"Show me the dependency tree for RoadmapCanvas"
```

**3. Documentation:**
```
"Generate API documentation for the store functions"
"Create a user guide for the roadmap feature"
```

**4. Refactoring:**
```
"Refactor the canvas rendering logic into smaller functions"
"Extract common styles into a shared theme file"
```

---

## 💡 Use Cases for Your Project

### 1. **Feature Development**
```
"I want to add a feature to export roadmaps as images"
→ Filesystem MCP will help create necessary files
→ Memory MCP will remember the feature requirements
```

### 2. **Bug Fixing**
```
"There's a bug in the text editing - help me find related files"
→ Filesystem MCP searches for relevant code
→ Memory MCP recalls similar issues
```

### 3. **Code Organization**
```
"Organize all utility functions into a utils folder"
→ Filesystem MCP handles file operations
→ Memory MCP tracks the new structure
```

### 4. **Learning & Improvement**
```
"Analyze my coding patterns and suggest best practices"
→ Filesystem MCP analyzes code
→ Memory MCP learns your style
```

---

## 🔧 Configuration

Your MCP servers are configured in `.kiro/settings/mcp.json`:

- **Filesystem**: Points to your project root
- **Memory**: Uses default knowledge graph storage
- **Playwright**: Disabled by default (enable for testing)

---

## 📚 Tips

1. **Be Specific**: "Create a TaskTimer component" is better than "make a timer"
2. **Use Context**: Memory MCP works better when you provide context
3. **Iterate**: Start simple, then refine based on results
4. **Combine Powers**: Use both MCPs together for complex tasks

---

## 🎯 Next Steps

Try these commands to get started:

1. `"Show me the project structure"`
2. `"Remember that this is a productivity app with skills, roles, and roadmaps"`
3. `"Find all components that use canvas"`
4. `"What are the main features we've built so far?"`

---

## 🆘 Need Help?

Just ask! For example:
- "How can I use Filesystem MCP to organize my code?"
- "What can Memory MCP remember about my project?"
- "Show me examples of what these MCPs can do"

---

**Happy Coding! 🚀**
