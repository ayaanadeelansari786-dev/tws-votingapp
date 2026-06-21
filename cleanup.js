const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

// Remove refreshResults completely, it's dead code
html = html.replace(/async function refreshResults\(\) \{[\s\S]*?renderResults\(\);\n    \}/, '');

// Clean up any remaining jsCategory mappings in admin (my previous script had a bug replacing it)
html = html.replace(/const jsCategory = v\.category === 'head_boy' \? 'boy' : \(v\.category === 'head_girl' \? 'girl' : v\.category\);/g, '');

html = html.replace(/if \(r\[jsCategory\] !== undefined && r\[jsCategory\]\[v\.candidate_id\] !== undefined\) \{/g, 'if (r[v.category] !== undefined && r[v.category][v.candidate_id] !== undefined) {');

html = html.replace(/r\[jsCategory\]\[v\.candidate_id\]\+\+;/g, 'r[v.category][v.candidate_id]++;');

fs.writeFileSync('index.html', html, 'utf8');
console.log('Cleanup complete.');
