const fs = require('fs');
const path = require('path');

const pages = ['security', 'permissions', 'integrations'];

pages.forEach(page => {
  const filePath = path.join(process.cwd(), 'app', 'admin', page, 'page.tsx');
  if (!fs.existsSync(filePath)) return;
  
  let content = fs.readFileSync(filePath, 'utf-8');

  // Add state for activeTab
  if (!content.includes('const [activeTab, setActiveTab]')) {
    content = content.replace("const [searchQuery, setSearchQuery] = useState('');", 
                              "const [searchQuery, setSearchQuery] = useState('');\n  const [activeTab, setActiveTab] = useState('General');");
  }

  // Replace hardcoded map string with React JSX mapping
  const oldTabsPattern = /\{\['General', 'Security', 'Notifications', 'Advanced'\].map\(\(tab, i\) => `[\s\S]*?`\).join\(''\)\}/g;
  const newTabs = `{['General', 'Security', 'Notifications', 'Advanced'].map((tab, i) => (
                <button 
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={\`w-full text-left px-4 py-3 text-sm font-medium border-l-2 \${activeTab === tab ? 'border-blue-500 bg-blue-500/5 text-blue-400' : 'border-transparent text-gray-400 hover:bg-gray-800 hover:text-gray-200'} transition-all\`}
                >
                  {tab} Settings
                </button>
              ))}`;
  content = content.replace(oldTabsPattern, newTabs);

  // Update headers to be dynamic
  content = content.replace(/<h3 className="text-lg font-bold text-white mb-6">Configuration Options<\/h3>/g, 
    '<h3 className="text-lg font-bold text-white mb-6">{activeTab} Configuration Options</h3>');
    
  // Make the inputs dynamic
  const oldInputsPattern = /\{\[1, 2, 3\].map\(i => `[\s\S]*?`\).join\(''\)\}/g;
  const newInputs = `{[1, 2, 3].map(i => (
                  <div key={i}>
                    <label className="block text-sm font-medium text-gray-400 mb-2">{activeTab} Setting Option {i}</label>
                    <input type="text" defaultValue="Current Value" className="w-full bg-[#0a0f1c] border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-blue-500 transition-colors" />
                    <p className="text-xs text-gray-500 mt-1">Brief description of what this setting does.</p>
                  </div>
                  ))}`;
  content = content.replace(oldInputsPattern, newInputs);

  fs.writeFileSync(filePath, content);
  console.log('Fixed', filePath);
});
